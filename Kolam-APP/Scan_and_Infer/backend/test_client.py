"""
Small test client for the backend (quick sanity checks).

Usage (from hybrid/backend):
    python test_client.py --model-info
    python test_client.py --predict /path/to/image.jpg
    python test_client.py --combined /path/to/image.jpg

This is intended to be a helpful developer tool during local development.
"""
import argparse
import requests
import sys

BASE = 'http://127.0.0.1:5001'


def model_info():
    r = requests.get(BASE + '/api/model-info')
    print('status', r.status_code)
    print(r.text)


def predict(path):
    with open(path, 'rb') as f:
        files = {'image': f}
        r = requests.post(BASE + '/api/predict', files=files)
        print('status', r.status_code)
        print(r.text)


def combined(path):
    with open(path, 'rb') as f:
        files = {'image': f}
        r = requests.post(BASE + '/api/combined', files=files)
        print('status', r.status_code)
        print(r.text)


def check_kolam(path):
    with open(path, 'rb') as f:
        files = {'image': f}
        r = requests.post(BASE + '/api/check-kolam', files=files)
        print('status', r.status_code)
        print(r.text)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--model-info', action='store_true')
    parser.add_argument('--predict')
    parser.add_argument('--combined')
    parser.add_argument('--check-kolam')
    args = parser.parse_args()

    if args.model_info:
        model_info()
        return

    if args.predict:
        predict(args.predict)
        return

    if args.combined:
        combined(args.combined)
        return

    if args.check_kolam:
        check_kolam(args.check_kolam)
        return

    print('Usage examples:')
    print('  python test_client.py --model-info')
    print('  python test_client.py --predict example.jpg')
    print('  python test_client.py --check-kolam example.jpg')


if __name__ == '__main__':
    main()
