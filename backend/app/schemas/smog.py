"""
Pydantic schemas for AeroPulse AI urban air quality orchestration.
Defines data contracts for smog navigation, indoor defense, and impact metrics.
"""

from enum import StrEnum

from pydantic import BaseModel, Field, field_validator


class LifestyleVertical(StrEnum):
    """Target user lifestyle vertical."""

    FAMILY = "family"
    COMMUTER = "commuter"
    SENIOR = "senior"
    COMMUNITY = "community"


class AirQualitySeverity(StrEnum):
    """Standardized air quality severity classification."""

    MODERATE = "moderate"
    UNHEALTHY = "unhealthy"
    VERY_UNHEALTHY = "very_unhealthy"
    HAZARDOUS = "hazardous"


class AirQualityDefenseRequest(BaseModel):
    """User input payload requesting an air quality defense blueprint."""

    city_or_region: str = Field(
        ...,
        min_length=2,
        max_length=120,
        description="Target city or municipal district.",
        examples=["New Delhi, NCR", "Salt Lake City, UT", "Bakersfield, CA"],
    )
    baseline_aqi: int = Field(
        ...,
        ge=20,
        le=999,
        description="Current or forecasted ambient Air Quality Index.",
        examples=[320],
    )
    lifestyle_vertical: LifestyleVertical = Field(
        default=LifestyleVertical.FAMILY,
        description="Selected household lifestyle profile.",
    )
    household_profile: str = Field(
        ...,
        min_length=3,
        max_length=300,
        description="Family composition and lifestyle context.",
        examples=["Family of 4 with a 5-year-old child and elderly grandparent with asthma."],
    )
    daily_commute_mode: str = Field(
        default="Personal car and school bus",
        max_length=200,
        description="Primary transportation and commute methods.",
    )
    home_type: str = Field(
        default="Apartment with balcony",
        max_length=150,
        description="Housing structure and natural ventilation layout.",
    )
    vulnerabilities: list[str] = Field(
        default_factory=lambda: ["Asthma / Respiratory sensitivity"],
        description="Active health or vulnerability flags.",
    )

    @field_validator("city_or_region", "household_profile", "daily_commute_mode", "home_type")
    @classmethod
    def strip_whitespace(cls, value: str) -> str:
        """Sanitize incoming text fields by trimming leading and trailing whitespace."""
        return value.strip()


class RoutineSlot(BaseModel):
    """Time-specific routine recommendation slot."""

    time_window: str = Field(..., description="Operating time interval (e.g. 06:00 - 08:30)")
    activity_type: str = Field(..., description="Daily routine activity category")
    exposure_risk: str = Field(..., description="Exposure risk rating: LOW, MODERATE, SEVERE")
    actionable_guidance: str = Field(..., description="Concrete protective recommendation")
    ventilation_status: str = Field(..., description="SEALED, CIRCULATE, or FILTERED_OPEN")


class RoutineSchedule(BaseModel):
    """Daily schedule and outdoor exposure navigation roadmap."""

    safe_exercise_window: str = Field(..., description="Recommended window for physical exercise")
    optimal_commute_window: str = Field(..., description="Safest commute travel window")
    daily_routine_timeline: list[RoutineSlot] = Field(..., description="Hour by hour schedule")
    peak_smog_warning: str = Field(..., description="Thermal inversion peak warning and timing")


class IndoorDefenseRoom(BaseModel):
    """Room-by-room indoor air quality mitigation measures."""

    room_name: str = Field(..., description="Living Room, Bedroom, Kitchen, etc.")
    containment_protocol: str = Field(
        ..., description="Sealing, door buffering, or air-locking protocol"
    )
    diy_air_hack: str = Field(..., description="Cost effective purification or circulation tactic")
    humidity_and_toxin_control: str = Field(
        ..., description="VOC, moisture, and cooking exhaust guidance"
    )


class IndoorDefensePlan(BaseModel):
    """Complete indoor air quality defense and DIY cleaner engineering."""

    overall_strategy: str = Field(..., description="Core architectural indoor defense summary")
    room_protocols: list[IndoorDefenseRoom] = Field(
        ..., description="Room specific mitigation protocols"
    )
    diy_cleaner_guide: str = Field(
        ..., description="Step by step Corsi Rosenthal / MERV13 cleaner guide"
    )
    air_purifier_runtime_schedule: str = Field(
        ..., description="Energy optimized filtration cycle schedule"
    )


class EmissionAlternativeItem(BaseModel):
    """Specific low-emission alternative pairing."""

    category: str = Field(..., description="Transport, Energy, Waste, or Community")
    conventional_practice: str = Field(..., description="High emission baseline activity")
    sustainable_alternative: str = Field(..., description="Accessible lower emission substitution")
    carbon_and_particulate_savings: str = Field(..., description="Quantified comparative reduction")
    community_action: str = Field(..., description="Collaborative neighborhood initiative")


class EmissionAlternatives(BaseModel):
    """Low-emission and sustainable community initiatives."""

    personal_transport_alternatives: list[EmissionAlternativeItem] = Field(
        ..., description="List of targeted low emission substitutes"
    )
    energy_conservation_actions: list[str] = Field(
        ..., description="Peak load electricity saving actions"
    )
    neighborhood_collective_impact: str = Field(
        ..., description="Collective anti smog community syndication guidance"
    )


class DirectImpactMetrics(BaseModel):
    """Quantified health and ecological direct impact estimations."""

    estimated_pm25_inhalation_reduction_percent: float = Field(
        ..., description="Estimated personal PM2.5 lung intake reduction percentage"
    )
    daily_carbon_saved_kg: float = Field(
        ..., description="Daily household carbon emissions prevented in kg CO2e"
    )
    clean_air_hours_gained: int = Field(
        ..., description="Total hours of clean air exposure secured per day"
    )
    respiratory_risk_reduction_level: str = Field(
        ..., description="Relative risk mitigation level: Moderate, High, or Critical"
    )
    impact_summary: str = Field(
        ..., description="Narrative synthesis of the direct real world consequences of choices"
    )


class AirQualityDefenseResponse(BaseModel):
    """Master response blueprint synthesized by the orchestrator."""

    city_or_region: str
    baseline_aqi: int
    lifestyle_vertical: LifestyleVertical
    executive_summary: str
    routine: RoutineSchedule
    indoor_defense: IndoorDefensePlan
    emission_alternatives: EmissionAlternatives
    impact_metrics: DirectImpactMetrics


class WhatIfCrisisRequest(BaseModel):
    """Request payload to simulate a real-time air quality crisis or change."""

    city_or_region: str = Field(..., min_length=2)
    baseline_aqi: int = Field(..., ge=20, le=999)
    crisis_scenario: str = Field(
        ...,
        min_length=5,
        max_length=300,
        description=(
            "Sudden scenario change (e.g. AQI spikes to 450, purifier breaks, outdoor commute)."
        ),
    )

    @field_validator("city_or_region", "crisis_scenario")
    @classmethod
    def strip_whitespace(cls, value: str) -> str:
        """Sanitize text fields."""
        return value.strip()


class WhatIfCrisisResponse(BaseModel):
    """Dynamic response adapting the plan to emergency crisis conditions."""

    crisis_scenario: str
    scenario_analysis: str
    immediate_emergency_actions: list[str]
    routine_pivot: str
    indoor_pivot: str
    health_safety_score: float
