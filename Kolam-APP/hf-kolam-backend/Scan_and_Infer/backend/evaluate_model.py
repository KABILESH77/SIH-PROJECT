"""
Model Evaluation Script
Loads the saved model and displays comprehensive metrics
"""

import os
import json
import numpy as np
import tensorflow as tf
from sklearn.metrics import classification_report, confusion_matrix
import matplotlib.pyplot as plt
import seaborn as sns

# Configuration
MODEL_PATH = 'saved_model/saved_model/model.keras'
CLASS_NAMES_PATH = 'saved_model/saved_model/class_names.json'

def load_model_and_classes():
    """Load the trained model and class names"""
    print("Loading model...")
    model = tf.keras.models.load_model(MODEL_PATH)
    
    with open(CLASS_NAMES_PATH, 'r') as f:
        class_names = json.load(f)
    
    print(f"✓ Model loaded successfully")
    print(f"✓ Classes: {len(class_names)}")
    return model, class_names


def display_model_summary(model):
    """Display model architecture summary"""
    print("\n" + "="*60)
    print("MODEL ARCHITECTURE SUMMARY")
    print("="*60)
    model.summary()
    
    print("\n" + "="*60)
    print("MODEL CONFIGURATION")
    print("="*60)
    print(f"Total parameters: {model.count_params():,}")
    
    trainable = sum([tf.size(w).numpy() for w in model.trainable_weights])
    non_trainable = sum([tf.size(w).numpy() for w in model.non_trainable_weights])
    
    print(f"Trainable parameters: {trainable:,}")
    print(f"Non-trainable parameters: {non_trainable:,}")
    print(f"Input shape: {model.input_shape}")
    print(f"Output shape: {model.output_shape}")


def display_training_summary():
    """Display training metrics from summary file"""
    summary_path = 'saved_model/saved_model/training_summary.txt'
    if os.path.exists(summary_path):
        print("\n" + "="*60)
        print("TRAINING SUMMARY")
        print("="*60)
        with open(summary_path, 'r') as f:
            print(f.read())


def evaluate_on_test_data(model, class_names, test_data_path=None):
    """
    Evaluate model on test data if available
    You'll need to provide the path to your test dataset
    """
    if test_data_path is None or not os.path.exists(test_data_path):
        print("\n" + "="*60)
        print("TEST DATA EVALUATION")
        print("="*60)
        print("ℹ️  Test data path not provided or doesn't exist")
        print("To evaluate on test data, provide the test dataset path")
        return None, None
    
    # Load test data
    print(f"\nLoading test data from: {test_data_path}")
    test_ds = tf.keras.preprocessing.image_dataset_from_directory(
        test_data_path,
        image_size=(224, 224),
        batch_size=32,
        shuffle=False
    )
    
    # Get predictions
    print("Generating predictions...")
    y_true = []
    y_pred = []
    
    for images, labels in test_ds:
        predictions = model.predict(images, verbose=0)
        y_true.extend(labels.numpy())
        y_pred.extend(np.argmax(predictions, axis=1))
    
    y_true = np.array(y_true)
    y_pred = np.array(y_pred)
    
    # Classification Report
    print("\n" + "="*60)
    print("CLASSIFICATION REPORT")
    print("="*60)
    print(classification_report(y_true, y_pred, target_names=class_names, digits=4))
    
    # Confusion Matrix
    cm = confusion_matrix(y_true, y_pred)
    print("\n" + "="*60)
    print("CONFUSION MATRIX")
    print("="*60)
    print(cm)
    
    # Per-class metrics
    print("\n" + "="*60)
    print("PER-CLASS METRICS")
    print("="*60)
    for i, class_name in enumerate(class_names):
        class_total = np.sum(y_true == i)
        class_correct = np.sum((y_true == i) & (y_pred == i))
        accuracy = class_correct / class_total if class_total > 0 else 0
        print(f"{class_name:30s}: {class_correct:3d}/{class_total:3d} ({accuracy*100:.2f}%)")
    
    # Plot confusion matrix
    plot_confusion_matrix(cm, class_names)
    
    return y_true, y_pred


def plot_confusion_matrix(cm, class_names, save_path='confusion_matrix.png'):
    """Plot and save confusion matrix"""
    plt.figure(figsize=(12, 10))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', 
                xticklabels=class_names, yticklabels=class_names,
                cbar_kws={'label': 'Count'})
    plt.title('Confusion Matrix', fontsize=16, pad=20)
    plt.ylabel('True Label', fontsize=12)
    plt.xlabel('Predicted Label', fontsize=12)
    plt.xticks(rotation=45, ha='right')
    plt.yticks(rotation=0)
    plt.tight_layout()
    plt.savefig(save_path, dpi=300, bbox_inches='tight')
    print(f"\n✓ Confusion matrix saved to: {save_path}")
    plt.close()


def test_single_prediction(model, class_names, image_path=None):
    """Test model on a single image"""
    if image_path is None or not os.path.exists(image_path):
        print("\n" + "="*60)
        print("SINGLE IMAGE PREDICTION TEST")
        print("="*60)
        print("ℹ️  To test on a single image, provide image path as argument")
        return
    
    print(f"\nTesting on image: {image_path}")
    
    # Load and preprocess image
    img = tf.keras.preprocessing.image.load_img(image_path, target_size=(224, 224))
    img_array = tf.keras.preprocessing.image.img_to_array(img)
    img_array = np.expand_dims(img_array, axis=0)
    img_array = img_array / 255.0  # Normalize if needed
    
    # Predict
    predictions = model.predict(img_array, verbose=0)
    predicted_class = np.argmax(predictions[0])
    confidence = predictions[0][predicted_class] * 100
    
    print(f"\nPredicted class: {class_names[predicted_class]}")
    print(f"Confidence: {confidence:.2f}%")
    print("\nAll class probabilities:")
    for i, (class_name, prob) in enumerate(zip(class_names, predictions[0])):
        print(f"  {class_name:30s}: {prob*100:6.2f}%")


def save_metrics_summary(model, class_names):
    """Save metrics summary to a file"""
    output_file = 'model_metrics_summary.txt'
    
    with open(output_file, 'w') as f:
        f.write("MODEL METRICS SUMMARY\n")
        f.write("="*60 + "\n\n")
        
        f.write(f"Model: {MODEL_PATH}\n")
        f.write(f"Classes: {len(class_names)}\n")
        f.write(f"Class names: {', '.join(class_names)}\n\n")
        
        f.write(f"Total parameters: {model.count_params():,}\n")
        trainable = np.sum([np.prod(w.shape) for w in model.trainable_weights])
        non_trainable = np.sum([np.prod(w.shape) for w in model.non_trainable_weights])
        f.write(f"Trainable parameters: {trainable:,}\n")
        f.write(f"Non-trainable parameters: {non_trainable:,}\n\n")
        
        f.write(f"Input shape: {model.input_shape}\n")
        f.write(f"Output shape: {model.output_shape}\n\n")
        
        # Add training summary if available
        summary_path = 'saved_model/saved_model/training_summary.txt'
        if os.path.exists(summary_path):
            with open(summary_path, 'r') as tf:
                f.write(tf.read())
    
    print(f"\n✓ Metrics summary saved to: {output_file}")


def main():
    """Main evaluation function"""
    print("\n" + "="*60)
    print("KOLAM CLASSIFIER MODEL EVALUATION")
    print("="*60)
    
    # Load model and classes
    model, class_names = load_model_and_classes()
    
    # Display model summary
    display_model_summary(model)
    
    # Display training summary
    display_training_summary()
    
    # Save metrics summary
    save_metrics_summary(model, class_names)
    
    # Evaluate on test data (if path provided)
    print("\n" + "="*60)
    print("ADDITIONAL EVALUATION OPTIONS")
    print("="*60)
    print("\n1. To evaluate on test dataset:")
    print("   evaluate_on_test_data(model, class_names, 'path/to/test/data')")
    print("\n2. To test on a single image:")
    print("   test_single_prediction(model, class_names, 'path/to/image.jpg')")
    print("\nYou can import this script and call these functions with your data paths")
    
    return model, class_names


if __name__ == "__main__":
    model, class_names = main()
    
    # Uncomment and modify these lines to evaluate on your test data:
    # TEST_DATA_PATH = 'path/to/your/test/dataset'
    # evaluate_on_test_data(model, class_names, TEST_DATA_PATH)
    
    # Uncomment and modify to test on a single image:
    # test_single_prediction(model, class_names, 'path/to/test/image.jpg')
