"""
Kolam Trace Module
Uses OpenCV for detecting dots, curves, and lines in kolam images.
Outputs traced version with dark dots and mild-colored lines/curves.
"""

import cv2
import numpy as np
from typing import Tuple, List, Dict, Any
import base64


class KolamTracer:
    """
    A class to trace kolam patterns from uploaded images.
    Detects dots (dark concentrated areas) and lines/curves,
    then renders them with distinct styling.
    """
    
    def __init__(self):
        # Colors for output
        self.dot_color = (30, 30, 50)  # Dark blue-black for dots
        self.line_color = (225, 220, 220)  # Very mild gray for lines
        self.background_color = (255, 255, 255)  # White background
    
    def set_background_color(self, hex_color: str):
        """Set background color from hex string like '#ffffff'"""
        if hex_color.startswith('#'):
            hex_color = hex_color[1:]
        r = int(hex_color[0:2], 16)
        g = int(hex_color[2:4], 16)
        b = int(hex_color[4:6], 16)
        self.background_color = (b, g, r)  # BGR for OpenCV
        
    def preprocess_image(self, image: np.ndarray) -> np.ndarray:
        """
        Preprocess the image: convert to grayscale and apply Gaussian blur.
        """
        # Convert to grayscale if needed
        if len(image.shape) == 3:
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        else:
            gray = image.copy()
        
        # Apply Gaussian blur to reduce noise
        blurred = cv2.GaussianBlur(gray, (5, 5), 0)
        
        return blurred
    
    def detect_dots(self, gray: np.ndarray) -> List[Tuple[int, int, int]]:
        """
        Detect dots in the image using blob detection and contour analysis.
        Returns list of (x, y, radius) tuples for detected dots.
        """
        dots = []
        
        # Adaptive thresholding to handle varying lighting
        thresh = cv2.adaptiveThreshold(
            gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
            cv2.THRESH_BINARY_INV, 11, 2
        )
        
        # Morphological operations to clean up
        kernel = np.ones((3, 3), np.uint8)
        thresh = cv2.morphologyEx(thresh, cv2.MORPH_OPEN, kernel, iterations=1)
        thresh = cv2.morphologyEx(thresh, cv2.MORPH_CLOSE, kernel, iterations=1)
        
        # Find contours
        contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        for contour in contours:
            area = cv2.contourArea(contour)
            perimeter = cv2.arcLength(contour, True)
            
            if perimeter == 0:
                continue
                
            # Circularity check (dots are roughly circular)
            circularity = 4 * np.pi * area / (perimeter * perimeter)
            
            # Get bounding circle
            (x, y), radius = cv2.minEnclosingCircle(contour)
            
            # Filter for dot-like shapes (circular, reasonable size)
            min_radius = 3
            max_radius = 30
            min_circularity = 0.5
            
            if (min_radius <= radius <= max_radius and 
                circularity >= min_circularity and
                area > 20):
                dots.append((int(x), int(y), int(radius)))
        
        # Remove overlapping dots (keep larger ones)
        dots = self._remove_overlapping_dots(dots)
        
        return dots
    
    def _remove_overlapping_dots(self, dots: List[Tuple[int, int, int]]) -> List[Tuple[int, int, int]]:
        """Remove overlapping dots, keeping the larger ones."""
        if not dots:
            return dots
            
        # Sort by radius (largest first)
        dots = sorted(dots, key=lambda d: d[2], reverse=True)
        
        filtered = []
        for dot in dots:
            x, y, r = dot
            is_overlapping = False
            
            for fx, fy, fr in filtered:
                dist = np.sqrt((x - fx) ** 2 + (y - fy) ** 2)
                if dist < (r + fr) * 0.7:  # 70% overlap threshold
                    is_overlapping = True
                    break
            
            if not is_overlapping:
                filtered.append(dot)
        
        return filtered
    
    def detect_lines_and_curves(self, gray: np.ndarray, dots: List[Tuple[int, int, int]]) -> Tuple[np.ndarray, List]:
        """
        Detect lines and curves using edge detection and contour analysis.
        Returns the edge mask and list of contours.
        """
        # Create a mask to exclude dot regions
        dot_mask = np.zeros_like(gray)
        for x, y, r in dots:
            cv2.circle(dot_mask, (x, y), int(r * 1.5), 255, -1)
        
        # Edge detection with Canny
        edges = cv2.Canny(gray, 30, 100)
        
        # Remove edges within dot regions
        edges_no_dots = cv2.bitwise_and(edges, cv2.bitwise_not(dot_mask))
        
        # Dilate edges slightly for visibility
        kernel = np.ones((2, 2), np.uint8)
        edges_dilated = cv2.dilate(edges_no_dots, kernel, iterations=1)
        
        # Find contours for curves
        contours, _ = cv2.findContours(edges_dilated, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
        
        # Filter small contours (noise)
        min_contour_length = 15
        filtered_contours = [c for c in contours if cv2.arcLength(c, False) > min_contour_length]
        
        return edges_dilated, filtered_contours
    
    def create_traced_image(
        self, 
        original: np.ndarray,
        dots: List[Tuple[int, int, int]],
        edges: np.ndarray,
        contours: List,
        show_dots: bool = True,
        show_lines: bool = True,
        dot_opacity: int = 100,
        line_opacity: int = 30
    ) -> np.ndarray:
        """
        Create the final traced image with dark dots and mild lines.
        """
        height, width = original.shape[:2]
        
        # Create white background
        output = np.full((height, width, 3), self.background_color, dtype=np.uint8)
        
        # Draw lines/curves first (so dots appear on top)
        if show_lines:
            # Create line layer
            line_layer = np.full((height, width, 3), self.background_color, dtype=np.uint8)
            
            # Draw edges as mild gray lines
            for contour in contours:
                # Smooth the contour
                epsilon = 0.01 * cv2.arcLength(contour, True)
                smoothed = cv2.approxPolyDP(contour, epsilon, True)
                cv2.polylines(line_layer, [smoothed], False, self.line_color, 1, cv2.LINE_AA)
            
            # Also draw the edge map for additional detail
            edge_color_img = np.full((height, width, 3), self.background_color, dtype=np.uint8)
            edge_mask = edges > 0
            edge_color_img[edge_mask] = self.line_color
            
            # Blend line layer with edge map
            line_layer = cv2.addWeighted(line_layer, 0.5, edge_color_img, 0.5, 0)
            
            # Apply opacity
            alpha = line_opacity / 100.0
            output = cv2.addWeighted(output, 1 - alpha, line_layer, alpha, 0)
        
        # Draw dots on top
        if show_dots:
            alpha = dot_opacity / 100.0
            for x, y, r in dots:
                # Draw filled circle for dot
                overlay = output.copy()
                cv2.circle(overlay, (x, y), max(r, 4), self.dot_color, -1, cv2.LINE_AA)
                # Optional: add a slightly larger outline
                cv2.circle(overlay, (x, y), max(r + 1, 5), self.dot_color, 1, cv2.LINE_AA)
                output = cv2.addWeighted(overlay, alpha, output, 1 - alpha, 0)
        
        return output
    
    def trace_kolam(
        self,
        image: np.ndarray,
        show_dots: bool = True,
        show_lines: bool = True,
        dot_opacity: int = 100,
        line_opacity: int = 30
    ) -> Dict[str, Any]:
        """
        Main method to trace a kolam image.
        
        Args:
            image: Input image (BGR format from OpenCV)
            show_dots: Whether to show detected dots
            show_lines: Whether to show detected lines/curves
            dot_opacity: Opacity of dots (0-100)
            line_opacity: Opacity of lines (0-100)
        
        Returns:
            Dictionary containing:
            - traced_image: The output traced image
            - dots: List of detected dot positions
            - num_dots: Number of dots detected
            - num_contours: Number of line/curve segments detected
        """
        # Preprocess
        gray = self.preprocess_image(image)
        
        # Detect dots
        dots = self.detect_dots(gray)
        
        # Detect lines and curves
        edges, contours = self.detect_lines_and_curves(gray, dots)
        
        # Create traced image
        traced = self.create_traced_image(
            image, dots, edges, contours,
            show_dots, show_lines,
            dot_opacity, line_opacity
        )
        
        return {
            'traced_image': traced,
            'dots': dots,
            'num_dots': len(dots),
            'num_contours': len(contours)
        }
    
    def image_to_base64(self, image: np.ndarray) -> str:
        """Convert OpenCV image to base64 string."""
        # Encode as PNG
        _, buffer = cv2.imencode('.png', image)
        # Convert to base64
        b64_string = base64.b64encode(buffer).decode('utf-8')
        return f"data:image/png;base64,{b64_string}"
    
    def base64_to_image(self, b64_string: str) -> np.ndarray:
        """Convert base64 string to OpenCV image."""
        # Remove data URL prefix if present
        if ',' in b64_string:
            b64_string = b64_string.split(',')[1]
        
        # Decode base64
        img_data = base64.b64decode(b64_string)
        
        # Convert to numpy array
        nparr = np.frombuffer(img_data, np.uint8)
        
        # Decode image
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        return image


# Singleton instance
tracer = KolamTracer()


def trace_kolam_image(
    image_base64: str,
    show_dots: bool = True,
    show_lines: bool = True,
    dot_opacity: int = 100,
    line_opacity: int = 30,
    background_color: str = '#ffffff'
) -> Dict[str, Any]:
    """
    Convenience function to trace a kolam from base64 image.
    
    Args:
        image_base64: Base64 encoded image string
        show_dots: Whether to show detected dots
        show_lines: Whether to show detected lines/curves
        dot_opacity: Opacity of dots (0-100)
        line_opacity: Opacity of lines (0-100)
        background_color: Hex color for background (e.g., '#ffffff')
    
    Returns:
        Dictionary with traced image (base64), dot count, and contour count
    """
    # Set background color
    tracer.set_background_color(background_color)
    
    # Convert base64 to image
    image = tracer.base64_to_image(image_base64)
    
    if image is None:
        return {'error': 'Failed to decode image'}
    
    # Trace the kolam
    result = tracer.trace_kolam(
        image,
        show_dots=show_dots,
        show_lines=show_lines,
        dot_opacity=dot_opacity,
        line_opacity=line_opacity
    )
    
    # Convert output to base64
    traced_b64 = tracer.image_to_base64(result['traced_image'])
    
    return {
        'traced_image': traced_b64,
        'dots': result['dots'],
        'num_dots': result['num_dots'],
        'num_contours': result['num_contours']
    }


if __name__ == '__main__':
    # Test with a sample image
    import sys
    
    if len(sys.argv) > 1:
        image_path = sys.argv[1]
        image = cv2.imread(image_path)
        
        if image is not None:
            result = tracer.trace_kolam(image)
            
            print(f"Detected {result['num_dots']} dots")
            print(f"Detected {result['num_contours']} line/curve segments")
            
            # Save output
            output_path = image_path.replace('.', '_traced.')
            cv2.imwrite(output_path, result['traced_image'])
            print(f"Saved traced image to {output_path}")
        else:
            print(f"Failed to load image: {image_path}")
    else:
        print("Usage: python kolam_trace.py <image_path>")
