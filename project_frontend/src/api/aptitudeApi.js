import api from "./axios";


// =========================================================
// START APTITUDE ASSESSMENT
// =========================================================

export const startAptitudeAssessment = async () => {
  const response = await api.post(
    "/aptitude/start"
  );

  return response.data;
};


// =========================================================
// SAVE APTITUDE ANSWER
// =========================================================

export const saveAptitudeAnswer = async ({
  assessment_id,
  question_id,
  selected_option,
}) => {
  const response = await api.put(
    "/aptitude/answer",
    {
      assessment_id,
      question_id,
      selected_option,
    }
  );

  return response.data;
};


// =========================================================
// SUBMIT APTITUDE ASSESSMENT
// =========================================================

export const submitAptitudeAssessment = async (
  assessment_id
) => {
  const response = await api.post(
    "/aptitude/submit",
    {
      assessment_id,
    }
  );

  return response.data;
};


// =========================================================
// ABANDON APTITUDE ASSESSMENT
// =========================================================

export const abandonAptitudeAssessment = async (
  assessment_id
) => {
  const response = await api.post(
    "/aptitude/abandon",
    {
      assessment_id,
    }
  );

  return response.data;
};


// =========================================================
// GET APTITUDE HISTORY
// =========================================================

export const getAptitudeHistory = async () => {
  const response = await api.get(
    "/aptitude/history"
  );

  return response.data;
};


// =========================================================
// GET PARTICULAR APTITUDE ASSESSMENT
// =========================================================

export const getAptitudeAssessment = async (
  assessment_id
) => {
  const response = await api.get(
    `/aptitude/${assessment_id}`
  );

  return response.data;
};