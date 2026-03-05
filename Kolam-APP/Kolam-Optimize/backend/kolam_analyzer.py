"""
Kolam Geometric Analysis Engine
Analyzes kolam images and extracts mathematical parameters using computer vision
"""

import cv2
import numpy as np
from typing import Dict, List, Tuple, Optional
from scipy import ndimage
from scipy.spatial import distance
from shapely.geometry import Point, Polygon
from skimage import morphology, measure


class KolamAnalyzer:
    """Analyzes kolam patterns to extract geometric parameters"""
    
    def __init__(self):
        self.image = None
        self.binary = None
        self.contours = None
        
    def load_image(self, image_path: str) -> np.ndarray:
        """Load and preprocess image"""
        self.image = cv2.imread(image_path)
        gray = cv2.cvtColor(self.image, cv2.COLOR_BGR2GRAY)
        # Binarize with adaptive thresholding
        self.binary = cv2.adaptiveThreshold(
            gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, 
            cv2.THRESH_BINARY_INV, 11, 2
        )
        return self.binary
    
    def load_image_array(self, image_array: np.ndarray) -> np.ndarray:
        """Load from numpy array"""
        if len(image_array.shape) == 3:
            gray = cv2.cvtColor(image_array, cv2.COLOR_BGR2GRAY)
        else:
            gray = image_array
        self.binary = cv2.adaptiveThreshold(
            gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
            cv2.THRESH_BINARY_INV, 11, 2
        )
        return self.binary
    
    def detect_dots(self) -> List[Tuple[int, int]]:
        """Detect dot positions in the kolam grid"""
        # Use blob detection
        params = cv2.SimpleBlobDetector_Params()
        params.filterByArea = True
        params.minArea = 10
        params.maxArea = 500
        params.filterByCircularity = True
        params.minCircularity = 0.6
        
        detector = cv2.SimpleBlobDetector_create(params)
        keypoints = detector.detect(self.binary)
        
        dots = [(int(kp.pt[0]), int(kp.pt[1])) for kp in keypoints]
        return dots
    
    def analyze_dot_grid(self, dots: List[Tuple[int, int]]) -> Dict:
        """Analyze dot grid structure"""
        if len(dots) < 4:
            return {
                'dot_count_total': len(dots),
                'grid_type': 'unknown',
                'grid_rows': 0,
                'grid_columns': 0
            }
        
        # Calculate distances between nearest dots
        dots_array = np.array(dots)
        distances = []
        for i, dot in enumerate(dots_array):
            dists = distance.cdist([dot], dots_array)[0]
            dists = np.sort(dists[dists > 0])
            if len(dists) > 0:
                distances.append(dists[0])
        
        avg_spacing = np.mean(distances) if distances else 0
        
        # Estimate grid dimensions
        if len(dots_array) > 0:
            x_coords = dots_array[:, 0]
            y_coords = dots_array[:, 1]
            
            x_range = x_coords.max() - x_coords.min()
            y_range = y_coords.max() - y_coords.min()
            
            if avg_spacing > 0:
                cols = int(x_range / avg_spacing) + 1
                rows = int(y_range / avg_spacing) + 1
            else:
                cols = rows = 0
        else:
            cols = rows = 0
        
        # Determine grid type
        grid_type = 'square'
        if abs(cols - rows) < 2:
            grid_type = 'square'
        else:
            grid_type = 'rectangular'
        
        return {
            'dot_count_total': len(dots),
            'grid_type': grid_type,
            'grid_rows': rows,
            'grid_columns': cols,
            'average_spacing': avg_spacing
        }
    
    def detect_symmetry(self) -> Dict:
        """Detect symmetry in the kolam pattern"""
        h, w = self.binary.shape
        center_x, center_y = w // 2, h // 2
        
        # Test bilateral symmetry (vertical and horizontal)
        left = self.binary[:, :center_x]
        right = np.fliplr(self.binary[:, center_x:])
        min_width = min(left.shape[1], right.shape[1])
        vertical_symmetry_score = np.sum(
            left[:, -min_width:] == right[:, :min_width]
        ) / (h * min_width)
        
        top = self.binary[:center_y, :]
        bottom = np.flipud(self.binary[center_y:, :])
        min_height = min(top.shape[0], bottom.shape[0])
        horizontal_symmetry_score = np.sum(
            top[-min_height:, :] == bottom[:min_height, :]
        ) / (min_height * w)
        
        bilateral_symmetry = (vertical_symmetry_score > 0.85 or 
                             horizontal_symmetry_score > 0.85)
        
        # Detect radial symmetry
        radial_count = self._detect_radial_symmetry()
        
        # Estimate rotational symmetry degrees
        rotational_degrees = None
        if radial_count in [4, 6, 8, 12]:
            rotational_degrees = 360 // radial_count
        
        return {
            'bilateral_symmetry': bilateral_symmetry,
            'radial_symmetry_count': radial_count if radial_count > 0 else None,
            'rotational_symmetry_degrees': rotational_degrees
        }
    
    def _detect_radial_symmetry(self) -> int:
        """Detect radial symmetry order"""
        # Convert to polar coordinates and analyze
        h, w = self.binary.shape
        center = (w // 2, h // 2)
        
        # Sample at different angles
        angles_to_test = [4, 6, 8, 12, 16]
        best_symmetry = 0
        best_count = 0
        
        for n in angles_to_test:
            angle_step = 360 / n
            slices = []
            
            for i in range(n):
                angle = np.radians(i * angle_step)
                # Sample radial slice
                slice_data = self._get_radial_slice(center, angle)
                slices.append(slice_data)
            
            # Calculate similarity between slices
            if len(slices) > 1:
                similarity = self._calculate_slice_similarity(slices)
                if similarity > best_symmetry:
                    best_symmetry = similarity
                    best_count = n
        
        return best_count if best_symmetry > 0.7 else 0
    
    def _get_radial_slice(self, center: Tuple[int, int], 
                          angle: float, width: int = 10) -> np.ndarray:
        """Extract a radial slice from the image"""
        h, w = self.binary.shape
        max_radius = min(center[0], center[1], w - center[0], h - center[1])
        
        points = []
        for r in range(0, max_radius, 5):
            x = int(center[0] + r * np.cos(angle))
            y = int(center[1] + r * np.sin(angle))
            if 0 <= x < w and 0 <= y < h:
                points.append(self.binary[y, x])
        
        return np.array(points)
    
    def _calculate_slice_similarity(self, slices: List[np.ndarray]) -> float:
        """Calculate similarity between radial slices"""
        if not slices:
            return 0.0
        
        min_len = min(len(s) for s in slices)
        slices_normalized = [s[:min_len] for s in slices]
        
        similarities = []
        for i in range(len(slices_normalized)):
            for j in range(i + 1, len(slices_normalized)):
                sim = np.sum(slices_normalized[i] == slices_normalized[j]) / min_len
                similarities.append(sim)
        
        return np.mean(similarities) if similarities else 0.0
    
    def count_petals(self) -> int:
        """Count the number of petals/loops in the kolam"""
        # Find contours
        contours, _ = cv2.findContours(
            self.binary, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
        )
        
        # Filter contours by area and shape
        petals = []
        for cnt in contours:
            area = cv2.contourArea(cnt)
            if 100 < area < 10000:  # Filter by reasonable petal size
                # Check if it's roughly circular (petal-like)
                perimeter = cv2.arcLength(cnt, True)
                if perimeter > 0:
                    circularity = 4 * np.pi * area / (perimeter * perimeter)
                    if 0.3 < circularity < 1.2:
                        petals.append(cnt)
        
        return len(petals)
    
    def count_layers(self) -> int:
        """Count concentric layers from center"""
        h, w = self.binary.shape
        center = (w // 2, h // 2)
        
        # Calculate distance transform
        dist_transform = cv2.distanceTransform(
            255 - self.binary, cv2.DIST_L2, 5
        )
        
        # Find local maxima (representing layers)
        from scipy import ndimage
        maxima = (dist_transform == ndimage.maximum_filter(
            dist_transform, size=20
        ))
        
        labeled, num_features = ndimage.label(maxima)
        return max(num_features - 1, 1)  # Subtract background
    
    def analyze_line_style(self) -> Dict:
        """Analyze the line style and characteristics"""
        # Skeletonize to get line structure
        skeleton = morphology.skeletonize(self.binary > 0)
        
        # Calculate line smoothness
        smoothness = self._calculate_smoothness(skeleton)
        
        # Detect line type
        line_style = self._detect_line_style(skeleton)
        
        # Check closure
        closure = self._check_closure(skeleton)
        
        return {
            'line_style': line_style,
            'smoothness_level': int(smoothness * 100),
            'closure': closure
        }
    
    def _calculate_smoothness(self, skeleton: np.ndarray) -> float:
        """Calculate smoothness of lines (0-1)"""
        # Count direction changes along skeleton
        contours = measure.find_contours(skeleton, 0.5)
        
        if not contours:
            return 0.5
        
        smoothnesses = []
        for contour in contours:
            if len(contour) < 3:
                continue
            
            # Calculate angles between consecutive segments
            angles = []
            for i in range(len(contour) - 2):
                v1 = contour[i + 1] - contour[i]
                v2 = contour[i + 2] - contour[i + 1]
                
                angle = np.arccos(
                    np.dot(v1, v2) / (np.linalg.norm(v1) * np.linalg.norm(v2) + 1e-6)
                )
                angles.append(abs(angle))
            
            if angles:
                # Lower angle variance = smoother
                smoothness = 1.0 - (np.std(angles) / np.pi)
                smoothnesses.append(max(0, min(1, smoothness)))
        
        return np.mean(smoothnesses) if smoothnesses else 0.5
    
    def _detect_line_style(self, skeleton: np.ndarray) -> str:
        """Detect the style of lines"""
        # Analyze curvature
        contours = measure.find_contours(skeleton, 0.5)
        
        if not contours:
            return 'straight'
        
        total_curvature = 0
        total_points = 0
        
        for contour in contours:
            if len(contour) > 10:
                # Fit to check curvature
                curvature = self._estimate_curvature(contour)
                total_curvature += curvature
                total_points += 1
        
        if total_points == 0:
            return 'straight'
        
        avg_curvature = total_curvature / total_points
        
        if avg_curvature < 0.1:
            return 'straight'
        elif avg_curvature < 0.3:
            return 'bezier'
        elif avg_curvature < 0.6:
            return 'looped'
        else:
            return 'interlaced'
    
    def _estimate_curvature(self, contour: np.ndarray) -> float:
        """Estimate curvature of a contour"""
        if len(contour) < 3:
            return 0.0
        
        # Sample points
        n_samples = min(len(contour), 50)
        indices = np.linspace(0, len(contour) - 1, n_samples, dtype=int)
        samples = contour[indices]
        
        # Calculate deviation from straight line
        start, end = samples[0], samples[-1]
        line_length = np.linalg.norm(end - start)
        
        if line_length < 1:
            return 0.0
        
        deviations = []
        for point in samples[1:-1]:
            # Distance from point to line
            dist = np.abs(np.cross(end - start, start - point)) / line_length
            deviations.append(dist)
        
        return np.mean(deviations) / line_length if deviations else 0.0
    
    def _check_closure(self, skeleton: np.ndarray) -> str:
        """Check if loops are closed"""
        contours = measure.find_contours(skeleton, 0.5)
        
        if not contours:
            return 'open'
        
        closed_count = 0
        for contour in contours:
            if len(contour) > 10:
                # Check if start and end are close
                dist = np.linalg.norm(contour[0] - contour[-1])
                if dist < 10:  # Within 10 pixels
                    closed_count += 1
        
        if closed_count > len(contours) * 0.7:
            return 'perfectly closed loops'
        return 'open'
    
    def full_analysis(self, image_input) -> Dict:
        """Perform complete analysis and return all parameters"""
        # Load image
        if isinstance(image_input, str):
            self.load_image(image_input)
        else:
            self.load_image_array(image_input)
        
        # Detect dots
        dots = self.detect_dots()
        dot_analysis = self.analyze_dot_grid(dots)
        
        # Detect symmetry
        symmetry = self.detect_symmetry()
        
        # Count petals and layers
        petal_count = self.count_petals()
        layer_count = self.count_layers()
        
        # Analyze lines
        line_analysis = self.analyze_line_style()
        
        return {
            **dot_analysis,
            **symmetry,
            'number_of_petals': petal_count,
            'number_of_layers': layer_count,
            **line_analysis,
            'scallop_edges_present': False,  # Requires more advanced analysis
            'central_symbol': 'none',  # Requires pattern matching
            'outer_border': self._detect_border(),
            'zigzag_border': False  # Requires edge pattern analysis
        }
    
    def _detect_border(self) -> bool:
        """Detect if there's an outer border"""
        h, w = self.binary.shape
        margin = 10
        
        # Check edges
        top_edge = np.sum(self.binary[:margin, :]) / (margin * w)
        bottom_edge = np.sum(self.binary[-margin:, :]) / (margin * w)
        left_edge = np.sum(self.binary[:, :margin]) / (h * margin)
        right_edge = np.sum(self.binary[:, -margin:]) / (h * margin)
        
        avg_edge_density = (top_edge + bottom_edge + left_edge + right_edge) / 4
        
        return avg_edge_density > 0.3
