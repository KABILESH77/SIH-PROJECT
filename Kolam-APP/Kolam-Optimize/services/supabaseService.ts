import { supabase, isSupabaseConfigured, KolamRecord } from '../lib/supabase';

/**
 * Save a generated kolam to the database with improved error handling
 */
export async function saveKolamToHistory(
  kolamType: string,
  fieldValues: Record<string, any>,
  resultImageBase64: string,
  aiEngine: 'mistral' | 'gemini' | 'python',
  sourceImageBase64?: string,
  analysisResult?: any
): Promise<KolamRecord | null> {
  if (!isSupabaseConfigured()) {
    console.warn('⚠️ Supabase not configured. Skipping save to history.');
    return null;
  }

  console.log('📸 Starting kolam save process...');
  console.log('  Pattern:', kolamType);
  console.log('  AI Engine:', aiEngine);
  console.log('  Has source image:', !!sourceImageBase64);

  try {
    const timestamp = Date.now();
    const uploadedImages: string[] = []; // Track uploaded files for cleanup on error
    
    // Step 1: Upload source image if provided
    let sourceImageUrl: string | undefined;
    if (sourceImageBase64) {
      console.log('📤 Uploading source image...');
      const sourceBlob = base64ToBlob(sourceImageBase64);
      const sourceFileName = `source_${timestamp}_${Math.random().toString(36).substring(7)}.png`;
      
      const { data: sourceData, error: sourceError } = await supabase!.storage
        .from('kolam-images')
        .upload(sourceFileName, sourceBlob, {
          contentType: 'image/png',
          cacheControl: '3600',
          upsert: false
        });

      if (sourceError) {
        console.error('❌ Source image upload failed:', sourceError);
        throw new Error(`Source upload failed: ${sourceError.message}`);
      }
      
      uploadedImages.push(sourceFileName);
      const { data: sourcePublicData } = supabase!.storage
        .from('kolam-images')
        .getPublicUrl(sourceFileName);
      sourceImageUrl = sourcePublicData.publicUrl;
      console.log('✅ Source image uploaded:', sourceFileName);
    }

    // Step 2: Upload result image
    console.log('📤 Uploading result image...');
    const resultBlob = base64ToBlob(resultImageBase64);
    const resultFileName = `result_${timestamp}_${Math.random().toString(36).substring(7)}.png`;
    
    const { data: resultData, error: resultError } = await supabase!.storage
      .from('kolam-images')
      .upload(resultFileName, resultBlob, {
        contentType: 'image/png',
        cacheControl: '3600',
        upsert: false
      });

    if (resultError) {
      console.error('❌ Result image upload failed:', resultError);
      // Cleanup: delete source image if it was uploaded
      if (uploadedImages.length > 0) {
        console.log('🧹 Cleaning up uploaded source image...');
        await supabase!.storage.from('kolam-images').remove(uploadedImages);
      }
      throw new Error(`Result upload failed: ${resultError.message}`);
    }

    uploadedImages.push(resultFileName);
    const { data: resultPublicData } = supabase!.storage
      .from('kolam-images')
      .getPublicUrl(resultFileName);
    const resultImageUrl = resultPublicData.publicUrl;
    console.log('✅ Result image uploaded:', resultFileName);

    // Step 3: Save to database
    console.log('💾 Saving to database...');
    const { data, error } = await supabase!
      .from('kolam_history')
      .insert({
        kolam_type: kolamType,
        field_values: fieldValues,
        ai_engine: aiEngine,
        analysis_result: analysisResult,
      })
      .select()
      .single();

    if (error) {
      console.error('❌ Database insert failed:', error);
      // Cleanup: delete uploaded images
      console.log('🧹 Cleaning up uploaded images...');
      await supabase!.storage.from('kolam-images').remove(uploadedImages);
      throw new Error(`Database insert failed: ${error.message}`);
    }

    console.log('✅ Database record created:', data.id);

    // Step 4: Save images to kolam_images table
    const historyId = data.id;
    const imageRecords = [];

    if (sourceImageUrl) {
      imageRecords.push({
        kolam_history_id: historyId,
        image_url: sourceImageUrl,
        image_type: 'source',
        file_name: uploadedImages[0],
        storage_path: uploadedImages[0],
        storage_bucket: 'kolam-images',
        display_order: 0
      });
    }

    imageRecords.push({
      kolam_history_id: historyId,
      image_url: resultImageUrl,
      image_type: 'generated',
      file_name: resultFileName,
      storage_path: resultFileName,
      storage_bucket: 'kolam-images',
      display_order: sourceImageUrl ? 1 : 0
    });

    console.log('💾 Saving image records...');
    const { error: imagesError } = await supabase!
      .from('kolam_images')
      .insert(imageRecords);

    if (imagesError) {
      console.error('❌ Image records insert failed:', imagesError);
      // Note: We won't rollback the history record as CASCADE will handle cleanup
      console.warn('⚠️ Image records not saved, but history record exists');
    } else {
      console.log('✅ Image records saved successfully');
    }

    // Return the complete record with image URLs for backwards compatibility
    const completeRecord: KolamRecord = {
      ...data,
      source_image_url: sourceImageUrl,
      result_image_url: resultImageUrl
    };

    console.log('✨ Kolam saved successfully!');
    return completeRecord;

  } catch (error: any) {
    console.error('💥 Error saving kolam to history:', error);
    console.error('  Error details:', error.message || error);
    return null;
  }
}

/**
 * Fetch kolam history with images (most recent first)
 */
export async function fetchKolamHistory(limit: number = 50): Promise<KolamRecord[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  try {
    console.log('📥 Fetching kolam history...');
    
    // Fetch history records
    const { data: historyData, error: historyError } = await supabase!
      .from('kolam_history')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (historyError) {
      console.error('❌ Error fetching history:', historyError);
      throw historyError;
    }

    if (!historyData || historyData.length === 0) {
      console.log('📭 No history records found');
      return [];
    }

    console.log(`✅ Found ${historyData.length} history records`);

    // Fetch associated images for all records
    const historyIds = historyData.map(h => h.id);
    const { data: imagesData, error: imagesError } = await supabase!
      .from('kolam_images')
      .select('*')
      .in('kolam_history_id', historyIds)
      .order('display_order');

    if (imagesError) {
      console.warn('⚠️ Error fetching images:', imagesError);
      // Continue without images rather than failing completely
    }

    // Map images to history records
    const records: KolamRecord[] = historyData.map(history => {
      const images = imagesData?.filter(img => img.kolam_history_id === history.id) || [];
      const sourceImage = images.find(img => img.image_type === 'source');
      const resultImage = images.find(img => img.image_type === 'generated' || img.image_type === 'refined');

      return {
        ...history,
        source_image_url: sourceImage?.image_url,
        result_image_url: resultImage?.image_url || images[0]?.image_url || ''
      };
    });

    console.log(`✨ Successfully fetched ${records.length} kolams with images`);
    return records;

  } catch (error: any) {
    console.error('💥 Error fetching kolam history:', error);
    console.error('  Error details:', error.message || error);
    return [];
  }
}

/**
 * Delete a kolam from history (cascade deletes images)
 */
export async function deleteKolamFromHistory(id: string): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    return false;
  }

  try {
    console.log('🗑️ Deleting kolam:', id);

    // Fetch associated images from kolam_images table
    const { data: images, error: fetchError } = await supabase!
      .from('kolam_images')
      .select('storage_path, storage_bucket')
      .eq('kolam_history_id', id);

    if (fetchError) {
      console.error('❌ Error fetching images for deletion:', fetchError);
      throw fetchError;
    }

    // Delete files from storage
    if (images && images.length > 0) {
      console.log(`🧹 Deleting ${images.length} image file(s) from storage...`);
      const filesToDelete = images.map(img => img.storage_path);
      const { error: storageError } = await supabase!.storage
        .from('kolam-images')
        .remove(filesToDelete);

      if (storageError) {
        console.warn('⚠️ Storage deletion warning:', storageError);
        // Continue with database deletion even if storage cleanup fails
      } else {
        console.log('✅ Storage files deleted');
      }
    }

    // Delete from database (CASCADE will delete from kolam_images automatically)
    console.log('💾 Deleting database record...');
    const { error: deleteError } = await supabase!
      .from('kolam_history')
      .delete()
      .eq('id', id);

    if (deleteError) {
      console.error('❌ Database deletion failed:', deleteError);
      throw deleteError;
    }

    console.log('✅ Kolam deleted successfully');
    return true;

  } catch (error: any) {
    console.error('💥 Error deleting kolam from history:', error);
    console.error('  Error details:', error.message || error);
    return false;
  }
}

/**
 * Convert base64 string to Blob
 */
function base64ToBlob(base64: string): Blob {
  // Remove data URL prefix if present
  const base64Data = base64.includes(',') ? base64.split(',')[1] : base64;
  const byteCharacters = atob(base64Data);
  const byteArrays: Uint8Array[] = [];

  for (let offset = 0; offset < byteCharacters.length; offset += 512) {
    const slice = byteCharacters.slice(offset, offset + 512);
    const byteNumbers = new Array(slice.length);
    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    byteArrays.push(byteArray);
  }

  return new Blob(byteArrays as BlobPart[], { type: 'image/png' });
}
