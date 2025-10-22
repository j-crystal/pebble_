import React from 'react';
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import { AuthProvider } from './context/AuthContext';
import QueryProvider from './providers/QueryProvider';
import RequireAuth from './components/routes/RequireAuth.js';
import RedirectIfAuthed from './components/routes/RedirectIfAuthed.js';
import SignIn from './components/pages/SignIn.js';
import SignUp from './components/pages/SignUp.js';
import EnhancedHome from './components/pages/EnhancedHome.js';
import Landing from './components/pages/Landing.js';
import Service from './components/pages/Service.js';
import Contact from './components/pages/Contact.js';
import Header from './components/common/Header.js';
import Footer from './components/common/Footer.js';
import ErrorBoundary from './components/common/ErrorBoundary.js';
import QuickNavigation from './components/common/QuickNavigation.js';
import Breadcrumb from './components/common/Breadcrumb.js';
import Goals from './components/pages/Goals.js';
import Onboarding from './components/pages/Onboarding.js';
import Profile from './components/pages/Profile.js';
import Settings from './components/pages/Settings.js';
import ForgotPassword from './components/pages/ForgotPassword.js';
import KakaoCallback from './components/pages/KakaoCallback.js';
import KakaoSignUp from './components/pages/KakaoSignUp.js';

// 건강 데이터 입력 페이지들
import WeightInput from './components/pages/HealthData/WeightInput.js';
import SleepInput from './components/pages/HealthData/SleepInput.js';
import ExerciseInput from './components/pages/HealthData/ExerciseInput.js';
import NutritionInput from './components/pages/HealthData/NutritionInput.js';
import MoodInput from './components/pages/HealthData/MoodInput.js';
import WaterInput from './components/pages/HealthData/WaterInput.js';
import StepsInput from './components/pages/HealthData/StepsInput.js';
import NotFound from './components/pages/NotFound.js';

function App() {
  return (
    <Provider store={store}>
      <ErrorBoundary>
        <BrowserRouter>
          <QueryProvider>
            <AuthProvider>
          <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            
            {/* 나머지 페이지들은 Header/Footer와 함께 렌더링 */}
            <Routes>
              <Route
                path="/"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <Landing />
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route
                path="/service"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <Service />
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route
                path="/contact"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <Contact />
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route
                path="/signin"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <RedirectIfAuthed>
                        <SignIn />
                      </RedirectIfAuthed>
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route
                path="/signup"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <RedirectIfAuthed>
                        <SignUp />
                      </RedirectIfAuthed>
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route
                path="/forgot-password"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <RedirectIfAuthed>
                        <ForgotPassword />
                      </RedirectIfAuthed>
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route 
                path="/kakao-callback" 
                element={
                  <>
                    <Header />
                    <main style={{ flex: 1 }}>
                      <KakaoCallback />
                    </main>
                    <Footer />
                  </>
                } 
              />
              <Route 
                path="/kakao-signup" 
                element={
                  <>
                    <Header />
                    <main style={{ flex: 1 }}>
                      <KakaoSignUp />
                    </main>
                    <Footer />
                  </>
                } 
              />
              <Route
                path="/home"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <RequireAuth>
                        <EnhancedHome />
                      </RequireAuth>
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route
                path="/goals"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <RequireAuth>
                        <Goals />
                      </RequireAuth>
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route
                path="/onboarding"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <RequireAuth>
                        <Onboarding />
                      </RequireAuth>
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route
                path="/profile"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <RequireAuth>
                        <Profile />
                      </RequireAuth>
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route
                path="/mypage"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <RequireAuth>
                        <Profile />
                      </RequireAuth>
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route
                path="/settings"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <RequireAuth>
                        <Settings />
                      </RequireAuth>
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route
                path="/weight"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <RequireAuth>
                        <WeightInput />
                      </RequireAuth>
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route
                path="/sleep"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <RequireAuth>
                        <SleepInput />
                      </RequireAuth>
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route
                path="/exercise"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <RequireAuth>
                        <ExerciseInput />
                      </RequireAuth>
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route
                path="/nutrition"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <RequireAuth>
                        <NutritionInput />
                      </RequireAuth>
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route
                path="/water"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <RequireAuth>
                        <WaterInput />
                      </RequireAuth>
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route
                path="/mood"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <RequireAuth>
                        <MoodInput />
                      </RequireAuth>
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route
                path="/steps"
                element={(
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <RequireAuth>
                        <StepsInput />
                      </RequireAuth>
                    </main>
                    <Footer />
                  </>
                )}
              />
              <Route 
                path="*" 
                element={
                  <>
                    <Header />
                    <Breadcrumb />
                    <main style={{ flex: 1 }}>
                      <NotFound />
                    </main>
                    <Footer />
                  </>
                } 
              />
            </Routes>
          </div>
            <QuickNavigation />
          </AuthProvider>
        </QueryProvider>
      </BrowserRouter>
    </ErrorBoundary>
    </Provider>
  );
}

export default App;


