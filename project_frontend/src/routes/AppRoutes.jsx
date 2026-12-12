import { BrowserRouter, Routes, Route } from "react-router-dom";

// =========================================================
// PUBLIC PAGES
// =========================================================

import Landing from "../pages/landing/Landing";

// =========================================================
// AUTHENTICATION
// =========================================================

import Login from "../pages/auth/Login";
import Signup from "../pages/auth/Signup";

// =========================================================
// MAIN PAGES
// =========================================================

import Home from "../pages/Home";
import Dashboard from "../pages/dashboard/Dashboard";
import Settings from "../pages/settings/Settings";

// =========================================================
// APTITUDE ASSESSMENT
// =========================================================

import AssessmentInstructions from "../pages/aptitude/AssessmentInstructions";
import AptitudeTest from "../pages/aptitude/AptitudeTest";
import AptitudeResult from "../pages/aptitude/AptitudeResult";
import AptitudeHistory from "../pages/aptitude/AptitudeHistory";

// =========================================================
// TECHNICAL ASSESSMENT
// =========================================================

import TechnicalTest from "../pages/technical/TechnicalTest";
import TechnicalResult from "../pages/technical/TechnicalResult";
import TechnicalHistory from "../pages/technical/TechnicalHistory";
import TechnicalReview from "../pages/technical/TechnicalReview";
// =========================================================
// CODING ASSESSMENT
// =========================================================

import CodingInstructions from "../pages/coding/CodingInstructions";
import CodingTest from "../pages/coding/CodingTest";
import CodingResult from "../pages/coding/CodingResult";
import CodingHistory from "../pages/coding/CodingHistory";
// =========================================================
// PROTECTED ROUTE
// =========================================================

import ProtectedRoute from "./ProtectedRoute";


function AppRoutes() {
  return (
    <BrowserRouter>

      <Routes>

        {/* =====================================================
            LANDING PAGE
        ===================================================== */}

        <Route
          path="/"
          element={<Landing />}
        />


        {/* =====================================================
            AUTHENTICATION
        ===================================================== */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/signup"
          element={<Signup />}
        />


        {/* =====================================================
            PROTECTED HOME
        ===================================================== */}

        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />


        {/* =====================================================
            PROTECTED DASHBOARD
        ===================================================== */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />


        {/* =====================================================
            PROTECTED SETTINGS
        ===================================================== */}

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />


        {/* =====================================================
            APTITUDE ASSESSMENT
        ===================================================== */}

        {/* -----------------------------------------------------
            Aptitude Instructions
        ----------------------------------------------------- */}

        <Route
          path="/aptitude/instructions"
          element={
            <ProtectedRoute>
              <AssessmentInstructions />
            </ProtectedRoute>
          }
        />


        {/* -----------------------------------------------------
            Aptitude Test
        ----------------------------------------------------- */}

        <Route
          path="/aptitude/test"
          element={
            <ProtectedRoute>
              <AptitudeTest />
            </ProtectedRoute>
          }
        />


        {/* -----------------------------------------------------
            Aptitude Result
        ----------------------------------------------------- */}

        <Route
          path="/aptitude/result"
          element={
            <ProtectedRoute>
              <AptitudeResult />
            </ProtectedRoute>
          }
        />


        {/* -----------------------------------------------------
            Aptitude History
        ----------------------------------------------------- */}

        <Route
          path="/aptitude/history"
          element={
            <ProtectedRoute>
              <AptitudeHistory />
            </ProtectedRoute>
          }
        />


        {/* =====================================================
            TECHNICAL ASSESSMENT
        ===================================================== */}

        {/* -----------------------------------------------------
            Technical Instructions

            Reuses the same AssessmentInstructions component
            used by the Aptitude module.
        ----------------------------------------------------- */}

        <Route
          path="/technical/instructions"
          element={
            <ProtectedRoute>
              <AssessmentInstructions
                assessmentType="technical"
              />
            </ProtectedRoute>
          }
        />


        {/* -----------------------------------------------------
            Technical Test
        ----------------------------------------------------- */}

        <Route
          path="/technical/test"
          element={
            <ProtectedRoute>
              <TechnicalTest />
            </ProtectedRoute>
          }
        />


        {/* -----------------------------------------------------
            Technical Result
        ----------------------------------------------------- */}

        <Route
          path="/technical/result"
          element={
            <ProtectedRoute>
              <TechnicalResult />
            </ProtectedRoute>
          }
        />


        {/* =====================================================
            TECHNICAL ASSESSMENT HISTORY
        ===================================================== */}

        <Route
          path="/technical/history"
          element={
            <ProtectedRoute>
              <TechnicalHistory />
            </ProtectedRoute>
          }
        />


        {/* =====================================================
            TECHNICAL ASSESSMENT REVIEW
        ===================================================== */}

        <Route
          path="/technical/history/:assessment_id"
          element={
            <ProtectedRoute>
              <TechnicalReview />
            </ProtectedRoute>
          }
        />

        {/* =====================================================
            CODING ASSESSMENT
        ===================================================== */}

        {/* -----------------------------------------------------
            Coding Instructions
        ----------------------------------------------------- */}
<Route
  path="/coding/instructions"
  element={
    <ProtectedRoute>
      <CodingInstructions />
    </ProtectedRoute>
  }
/>
{/* -----------------------------------------------------
    Coding Test
----------------------------------------------------- */}

<Route
  path="/coding/test/:assessment_id"
  element={
    <ProtectedRoute>
      <CodingTest />
    </ProtectedRoute>
  }
/>{/* -----------------------------------------------------
    Coding Result
----------------------------------------------------- */}

<Route
  path="/coding/result/:assessment_id"
  element={
    <ProtectedRoute>
      <CodingResult />
    </ProtectedRoute>
  }
/>

<Route
  path="/coding/history"
  element={
    <ProtectedRoute>
      <CodingHistory />
    </ProtectedRoute>
  }
/>



        {/* =====================================================
            404 FALLBACK
        ===================================================== */}

        <Route
          path="*"
          element={<Landing />}
        />

      </Routes>

    </BrowserRouter>
  );
}


export default AppRoutes;