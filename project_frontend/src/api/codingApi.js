import api from "./axios";


// =========================================================
// START CODING ASSESSMENT
// =========================================================

export const startCodingAssessment = async (
  language
) => {
  const response = await api.post(
    "/coding/assessment/start",
    {
      language,
    }
  );

  return response.data;
};


// =========================================================
// GET CODING ASSESSMENT
// =========================================================

export const getCodingAssessment = async (
  assessment_id
) => {
  const response = await api.get(
    `/coding/assessment/${assessment_id}`
  );

  return response.data;
};


// =========================================================
// SAVE CODE
// =========================================================

export const saveCodingCode = async ({
  assessment_id,
  coding_question_id,
  language,
  source_code,
}) => {
  const response = await api.post(
    "/coding/code/save",
    {
      assessment_id,
      coding_question_id,
      language,
      source_code,
    }
  );

  return response.data;
};


// =========================================================
// RUN CODE
// =========================================================

export const runCodingCode = async ({
  coding_question_id,
  language,
  source_code,
}) => {
  const response = await api.post(
    "/coding/run",
    {
      coding_question_id,
      language,
      source_code,
    }
  );

  return response.data;
};


// =========================================================
// SUBMIT CODING SOLUTION
// =========================================================

export const submitCodingSolution = async ({
  assessment_id,
  coding_question_id,
  language,
  source_code,
}) => {
  const response = await api.post(
    "/coding/submit",
    {
      assessment_id,
      coding_question_id,
      language,
      source_code,
    }
  );

  return response.data;
};


// =========================================================
// SUBMIT CODING ASSESSMENT
// =========================================================

export const submitCodingAssessment = async (
  assessment_id
) => {
  const response = await api.post(
    "/coding/assessment/submit",
    {
      assessment_id,
    }
  );

  return response.data;
};


// =========================================================
// GET CODING RESULT
// =========================================================

export const getCodingResult = async (
  assessment_id
) => {
  const response = await api.get(
    `/coding/history/${assessment_id}`
  );

  return response.data;
};
// =========================================================
// ABANDON CODING ASSESSMENT
// =========================================================

export const abandonCodingAssessment = async (
  assessment_id
) => {
  const response = await api.post(
    "/coding/abandon",
    {
      assessment_id,
    }
  );

  return response.data;
};


// =========================================================
// GET CODING HISTORY
// =========================================================

export const getCodingHistory = async () => {
  const response = await api.get(
    "/coding/history"
  );

  return response.data;
};