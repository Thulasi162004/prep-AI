import api from "./axios";


// =========================================================
// START TECHNICAL ASSESSMENT
// =========================================================

export const startTechnicalAssessment = async (
  technology
) => {
  const response = await api.post(
    "/technical/start",
    {
      technology,
    }
  );

  return response.data;
};


// =========================================================
// SAVE TECHNICAL ANSWER
// =========================================================

export const saveTechnicalAnswer = async ({
  assessment_id,
  question_id,
  selected_answer,
}) => {
  const response = await api.put(
    "/technical/answer",
    {
      assessment_id,
      question_id,
      selected_answer,
    }
  );

  return response.data;
};


// =========================================================
// SUBMIT TECHNICAL ASSESSMENT
// =========================================================

export const submitTechnicalAssessment = async (
  assessment_id
) => {
  const response = await api.post(
    "/technical/submit",
    {
      assessment_id,
    }
  );

  return response.data;
};


// =========================================================
// ABANDON TECHNICAL ASSESSMENT
// =========================================================

export const abandonTechnicalAssessment = async (
  assessment_id
) => {
  const response = await api.post(
    "/technical/abandon",
    {
      assessment_id,
    }
  );

  return response.data;
};


// =========================================================
// GET TECHNICAL HISTORY
// =========================================================

export const getTechnicalHistory = async () => {
  const response = await api.get(
    "/technical/history"
  );

  return response.data;
};


// =========================================================
// GET  TECHNICAL ASSESSMENT REVIEW
// =========================================================

export const getTechnicalAssessment = async (
  assessment_id
) => {
  const response = await api.get(
    `/technical/history/${assessment_id}`
  );

  return response.data;
};  