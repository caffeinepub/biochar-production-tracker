# Specification

## Summary
**Goal:** Replace live camera capture inputs with standard local file upload inputs across all image input fields in the Biochar MidTech App forms.

**Planned changes:**
- Remove the `capture` attribute from all image input elements in `MoistureMeterReadingFormPage`, `TemperatureReadingsFormPage`, `WeightMeasurementsFormPage`, `BiocharAshMeasurementsFormPage`, and `MixingBiocharManureFormPage`
- Ensure all image inputs accept common image file types (JPEG, PNG, WEBP, etc.) from the local filesystem

**User-visible outcome:** Users can browse and select image files from their local machine on all form pages, instead of being prompted to use the live camera.
