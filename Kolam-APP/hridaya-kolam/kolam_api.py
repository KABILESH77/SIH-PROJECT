from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Tuple
import numpy as np
import math

app = FastAPI()

# Allow CORS for local frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def gcd(a, b):
    while b:
        a, b = b, a % b
    return a

def generate_sequence(m: int, n: int) -> List[int]:
    if gcd(m, n) != 1:
        return []
    sequence = [m]
    for k in range(1, m):
        a_k = (k * n) % m
        if a_k == 0:
            a_k = m
        sequence.append(a_k)
    return sequence

def generate_matrix(sequence: List[int], m: int, n: int) -> List[List[int]]:
    extended = sequence * n
    matrix = []
    for i in range(m):
        row = []
        for j in range(n):
            idx = i * n + j
            row.append(extended[idx])
        matrix.append(row)
    return matrix

def generate_polar_coordinates(sequence: List[int], m: int, n: int) -> Tuple[List[float], List[float]]:
    extended = sequence * n
    angle_step = 2 * math.pi / n
    angles = [(i % n) * angle_step for i in range(len(extended))]
    radii = extended.copy()
    # Close the loop
    angles.append(angles[0])
    radii.append(radii[0])
    return radii, angles

class KolamResponse(BaseModel):
    sequence: List[int]
    matrix: List[List[int]]
    radii: List[float]
    angles: List[float]
    error: str = ""

@app.get("/generate_kolam", response_model=KolamResponse)
def generate_kolam(m: int = Query(..., gt=1), n: int = Query(..., gt=1)):
    if gcd(m, n) != 1:
        return KolamResponse(sequence=[], matrix=[], radii=[], angles=[], error=f"gcd({m}, {n}) ≠ 1. Choose coprime values.")
    sequence = generate_sequence(m, n)
    matrix = generate_matrix(sequence, m, n)
    radii, angles = generate_polar_coordinates(sequence, m, n)
    return KolamResponse(sequence=sequence, matrix=matrix, radii=radii, angles=angles)
