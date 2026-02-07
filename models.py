"""
Pydantic models for request/response validation and serialization.
"""
from pydantic import BaseModel, Field, validator
from typing import List, Optional, Dict
from enum import Enum


class ProgrammingLanguage(str, Enum):
    """Supported programming languages."""
    PYTHON = "python"
    JAVASCRIPT = "javascript"
    JAVA = "java"
    CPP = "cpp"


class FocusArea(str, Enum):
    """Available code review focus areas."""
    BUG_DETECTION = "Bug Detection"
    SECURITY = "Security"
    PERFORMANCE = "Performance"
    BEST_PRACTICES = "Best Practices"


class SeverityLevel(str, Enum):
    """Issue severity levels."""
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class CodeReviewRequest(BaseModel):
    """Request model for code review endpoint."""
    
    code: str = Field(
        ..., 
        min_length=1,
        max_length=50000,
        description="Source code to review"
    )
    language: ProgrammingLanguage = Field(
        ...,
        description="Programming language of the code"
    )
    focus_areas: List[FocusArea] = Field(
        default=[FocusArea.BUG_DETECTION, FocusArea.BEST_PRACTICES],
        description="Areas to focus on during review"
    )
    
    @validator('code')
    def validate_code(cls, v):
        """Validate code is not just whitespace."""
        if not v.strip():
            raise ValueError("Code cannot be empty or whitespace only")
        return v
    
    @validator('focus_areas')
    def validate_focus_areas(cls, v):
        """Ensure at least one focus area is selected."""
        if not v:
            return [FocusArea.BUG_DETECTION, FocusArea.BEST_PRACTICES]
        return v
    
    class Config:
        json_schema_extra = {
            "example": {
                "code": "def add(a, b):\n    return a + b",
                "language": "python",
                "focus_areas": ["Bug Detection", "Best Practices"]
            }
        }


class CodeRewriteRequest(BaseModel):
    """Request model for code rewrite endpoint."""
    
    code: str = Field(
        ...,
        min_length=1,
        max_length=50000,
        description="Source code to rewrite"
    )
    language: ProgrammingLanguage = Field(
        ...,
        description="Programming language of the code"
    )
    focus_areas: List[FocusArea] = Field(
        default=[FocusArea.BUG_DETECTION, FocusArea.BEST_PRACTICES],
        description="Areas to focus on during rewrite"
    )
    
    @validator('code')
    def validate_code(cls, v):
        """Validate code is not just whitespace."""
        if not v.strip():
            raise ValueError("Code cannot be empty or whitespace only")
        return v
    
    class Config:
        json_schema_extra = {
            "example": {
                "code": "def add(a, b):\n    return a + b",
                "language": "python",
                "focus_areas": ["Performance", "Best Practices"]
            }
        }


class Issue(BaseModel):
    """Individual code issue model."""
    
    line: Optional[int] = Field(None, description="Line number where issue occurs")
    severity: SeverityLevel = Field(..., description="Issue severity level")
    category: str = Field(..., description="Issue category")
    description: str = Field(..., description="Detailed description of the issue")
    suggestion: str = Field(..., description="Suggested fix or improvement")
    impact: Optional[str] = Field(None, description="Impact of the issue")


class CodeReviewResponse(BaseModel):
    """Response model for code review endpoint."""
    
    success: bool = Field(..., description="Whether the review was successful")
    summary: str = Field(..., description="Overall code review summary")
    issues: List[Issue] = Field(default=[], description="List of identified issues")
    positive_aspects: List[str] = Field(default=[], description="Things done well")
    recommendations: List[str] = Field(default=[], description="General recommendations")
    raw_review: str = Field(..., description="Complete markdown review text")
    language: str = Field(..., description="Programming language analyzed")
    focus_areas: List[str] = Field(..., description="Focus areas used in review")
    
    class Config:
        json_schema_extra = {
            "example": {
                "success": True,
                "summary": "The code is functional but has several areas for improvement.",
                "issues": [
                    {
                        "line": 5,
                        "severity": "medium",
                        "category": "Error Handling",
                        "description": "Missing input validation",
                        "suggestion": "Add type checking for inputs",
                        "impact": "Could cause runtime errors with invalid inputs"
                    }
                ],
                "positive_aspects": ["Clean function naming", "Good code structure"],
                "recommendations": ["Add error handling", "Include docstrings"],
                "raw_review": "## Summary\n...",
                "language": "python",
                "focus_areas": ["Bug Detection", "Best Practices"]
            }
        }


class CodeRewriteResponse(BaseModel):
    """Response model for code rewrite endpoint."""
    
    success: bool = Field(..., description="Whether the rewrite was successful")
    original_code: str = Field(..., description="Original code provided")
    rewritten_code: str = Field(..., description="Improved, rewritten code")
    improvements: List[str] = Field(default=[], description="List of key improvements")
    changes_summary: List[str] = Field(default=[], description="Summary of changes made")
    raw_response: str = Field(..., description="Complete markdown response")
    language: str = Field(..., description="Programming language")
    focus_areas: List[str] = Field(..., description="Focus areas used in rewrite")
    
    class Config:
        json_schema_extra = {
            "example": {
                "success": True,
                "original_code": "def add(a, b):\n    return a + b",
                "rewritten_code": "def add(a: int, b: int) -> int:\n    \"\"\"Add two numbers.\"\"\"\n    return a + b",
                "improvements": ["Added type hints", "Added docstring"],
                "changes_summary": ["Implemented type safety", "Improved documentation"],
                "raw_response": "## Rewritten Code\n...",
                "language": "python",
                "focus_areas": ["Best Practices"]
            }
        }


class ErrorResponse(BaseModel):
    """Error response model."""
    
    success: bool = Field(False, description="Always False for errors")
    error: str = Field(..., description="Error message")
    detail: Optional[str] = Field(None, description="Detailed error information")
    
    class Config:
        json_schema_extra = {
            "example": {
                "success": False,
                "error": "Invalid request",
                "detail": "Code cannot be empty"
            }
        }


class HealthResponse(BaseModel):
    """Health check response model."""
    
    status: str = Field(..., description="Service status")
    version: str = Field(..., description="API version")
    groq_configured: bool = Field(..., description="Whether Groq API is configured")