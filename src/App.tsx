/*
 * Root router connecting "/", "/app", "/app/waste", "/app/tracker", "/app/community", and "/app/control".
 */
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { GreenBlockProvider } from '@/store/useGreenBlockStore';
import { AppShell } from '@/components/AppShell';
import  LandingPage  from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { OverviewPage } from '@/pages/OverviewPage';
import { WastePage } from '@/pages/WastePage';
import { TrackerPage } from '@/pages/TrackerPage';
import { CommunityPage } from '@/pages/CommunityPage';
import { ControlRoomPage } from '@/pages/ControlRoomPage';

export function App() {
  return (
    <GreenBlockProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/app" element={<AppShell />}>
            <Route index element={<OverviewPage />} />
            <Route path="waste" element={<WastePage />} />
            <Route path="tracker" element={<TrackerPage />} />
            <Route path="community" element={<CommunityPage />} />
            <Route path="control" element={<ControlRoomPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </GreenBlockProvider>
  );
}

export default App;
