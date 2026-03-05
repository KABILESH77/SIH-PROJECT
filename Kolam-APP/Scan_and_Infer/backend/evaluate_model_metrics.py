"""Evaluate saved kolam regional classification model on a test dataset.

Usage (PowerShell):

  # Install extra deps
  pip install -r backend/requirements.txt

  # Run evaluation (test images organized in subfolders per class):
  python backend/evaluate_model_metrics.py --model saved_model/saved_model/model.keras --data-dir path/to/test_dataset --output backend/model_detailed_metrics.txt --confusion-matrix backend/confusion_matrix.png

Test directory layout:
  test_dataset/
    Aipan_Uttarakhand/   *.jpg|*.png
    Alpana_West_Bengal/  *.jpg|*.png
    Aripan_Bihar/        *.jpg|*.png
    Jhoti_Chita_Orissa/  *.jpg|*.png
    Kolam_Tamil_Nadu/    *.jpg|*.png
    Muggu_Andhra_Pradesh/*.jpg|*.png

If class_names.json exists it will define class ordering; otherwise folder names sorted alphabetically.
"""
import os
import argparse
import json
from typing import List, Tuple

import numpy as np
import tensorflow as tf
from sklearn.metrics import classification_report, confusion_matrix, f1_score, precision_score, recall_score

try:
    import matplotlib.pyplot as plt  # optional for confusion matrix image
except Exception:
    plt = None

DEFAULT_IMAGE_SIZE = (224, 224)


def load_class_names(class_names_file: str, data_dir: str) -> List[str]:
    if class_names_file and os.path.exists(class_names_file):
        try:
            with open(class_names_file, 'r', encoding='utf-8') as fh:
                cls = json.load(fh)
            if isinstance(cls, list) and all(isinstance(c, str) for c in cls):
                return cls
        except Exception:
            pass
    # fallback: infer from subdirectories
    dirs = [d for d in os.listdir(data_dir) if os.path.isdir(os.path.join(data_dir, d))]
    return sorted(dirs)


def iter_images(data_dir: str, class_names: List[str]) -> Tuple[List[str], List[int]]:
    paths = []
    labels = []
    for idx, cname in enumerate(class_names):
        class_dir = os.path.join(data_dir, cname)
        if not os.path.isdir(class_dir):
            print(f"Warning: missing class folder '{cname}' in test dataset – skipping.")
            continue
        for fname in os.listdir(class_dir):
            if fname.lower().endswith(('.jpg', '.jpeg', '.png', '.bmp', '.webp')):
                paths.append(os.path.join(class_dir, fname))
                labels.append(idx)
    return paths, labels


def load_model(model_path: str):
    if not os.path.exists(model_path):
        raise FileNotFoundError(f"Model path not found: {model_path}")
    model = tf.keras.models.load_model(model_path)
    return model


def preprocess(path: str):
    img = tf.keras.utils.load_img(path, target_size=DEFAULT_IMAGE_SIZE)
    arr = tf.keras.utils.img_to_array(img)
    arr = tf.keras.applications.efficientnet.preprocess_input(arr)  # handles scaling
    return arr


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--model', default='saved_model/saved_model/model.keras', help='Path to saved Keras model')
    ap.add_argument('--data-dir', required=True, help='Root of test dataset with class subfolders')
    ap.add_argument('--class-names-file', default='saved_model/saved_model/class_names.json', help='Optional class names json')
    ap.add_argument('--batch-size', type=int, default=32)
    ap.add_argument('--output', default='backend/model_detailed_metrics.txt', help='Metrics text file output path')
    ap.add_argument('--confusion-matrix', default='backend/confusion_matrix.png', help='Optional path to save confusion matrix image')
    args = ap.parse_args()

    class_names = load_class_names(args.class_names_file, args.data_dir)
    print('Class ordering:', class_names)

    image_paths, y_true = iter_images(args.data_dir, class_names)
    if not image_paths:
        raise SystemExit('No test images found. Please supply a populated --data-dir.')

    print(f'Test samples: {len(image_paths)}')

    model = load_model(args.model)

    # Build dataset
    def gen():
        for p in image_paths:
            yield preprocess(p),

    ds = tf.data.Dataset.from_generator(gen, output_signature=(tf.TensorSpec(shape=(224, 224, 3), dtype=tf.float32),))
    ds = ds.batch(args.batch_size)

    preds = model.predict(ds, verbose=1)
    y_pred = np.argmax(preds, axis=1)

    # Metrics
    macro_f1 = f1_score(y_true, y_pred, average='macro')
    micro_f1 = f1_score(y_true, y_pred, average='micro')
    weighted_f1 = f1_score(y_true, y_pred, average='weighted')
    precision_macro = precision_score(y_true, y_pred, average='macro')
    recall_macro = recall_score(y_true, y_pred, average='macro')

    cls_report = classification_report(y_true, y_pred, target_names=class_names, digits=4)
    cm = confusion_matrix(y_true, y_pred)

    os.makedirs(os.path.dirname(args.output), exist_ok=True)
    with open(args.output, 'w', encoding='utf-8') as fh:
        fh.write('MODEL DETAILED METRICS\n')
        fh.write('============================================================\n\n')
        fh.write(f'Model: {args.model}\n')
        fh.write(f'Test samples: {len(image_paths)}\n')
        fh.write(f'Classes: {len(class_names)}\n')
        fh.write(f'Class names: {', '.join(class_names)}\n\n')
        fh.write('Global Metrics\n')
        fh.write('--------------\n')
        fh.write(f'Macro F1: {macro_f1:.4f}\n')
        fh.write(f'Micro F1: {micro_f1:.4f}\n')
        fh.write(f'Weighted F1: {weighted_f1:.4f}\n')
        fh.write(f'Macro Precision: {precision_macro:.4f}\n')
        fh.write(f'Macro Recall: {recall_macro:.4f}\n\n')
        fh.write('Per-Class Metrics\n')
        fh.write('-----------------\n')
        fh.write(cls_report + '\n')
        fh.write('Confusion Matrix (rows=true, cols=pred)\n')
        fh.write(str(cm) + '\n')

    print(f'Metrics written to {args.output}')

    if plt and args.confusion_matrix:
        try:
            fig, ax = plt.subplots(figsize=(8, 6))
            im = ax.imshow(cm, cmap='Blues')
            ax.set_title('Confusion Matrix')
            ax.set_xlabel('Predicted')
            ax.set_ylabel('True')
            ax.set_xticks(range(len(class_names)))
            ax.set_yticks(range(len(class_names)))
            ax.set_xticklabels(class_names, rotation=45, ha='right')
            ax.set_yticklabels(class_names)
            for i in range(cm.shape[0]):
                for j in range(cm.shape[1]):
                    ax.text(j, i, cm[i, j], ha='center', va='center', color='black', fontsize=9)
            fig.colorbar(im, ax=ax, fraction=0.046, pad=0.04)
            fig.tight_layout()
            out_path = args.confusion_matrix
            os.makedirs(os.path.dirname(out_path), exist_ok=True)
            fig.savefig(out_path, dpi=150)
            print(f'Confusion matrix image saved to {out_path}')
        except Exception as e:
            print('Failed to save confusion matrix image:', e)


if __name__ == '__main__':
    main()
