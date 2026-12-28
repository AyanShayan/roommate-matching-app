"""StudentAnswers: validated questionnaire answers of one student (features F01-F10)."""
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field, model_validator


class Chores(str, Enum):
    rota = "rota"
    split = "split"
    each_own = "each_own"


class Conflict(str, Enum):
    talk = "talk"
    message = "message"
    mediator = "mediator"


class StudentAnswers(BaseModel):
    # Unknown fields (a name, an e-mail) are rejected, so personal data cannot leak in.
    model_config = ConfigDict(extra="forbid")

    bedtime: float = Field(ge=20, le=28, description="Hour; 26 means 02:00")
    wake: float = Field(ge=4, le=14)
    cleanliness: int = Field(ge=1, le=5)
    noise: int = Field(ge=1, le=5)
    quiet_study: int = Field(ge=1, le=5)
    guests: int = Field(ge=1, le=5)
    smokes: bool
    accepts_smoker: bool
    budget_min: int = Field(ge=0, description="KZT per month")
    budget_max: int = Field(gt=0, description="KZT per month")
    chores: Chores
    conflict: Conflict

    @model_validator(mode="after")
    def budget_is_a_range(self):
        if self.budget_min > self.budget_max:
            raise ValueError("budget_min must not exceed budget_max")
        return self
