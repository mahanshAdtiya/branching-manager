import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ProtectedRoutes, PublicRoutes } from './utils';
import { LandingPage, LoginPage, Chapter, Story } from './pages';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/hooks/useFirebase';
import { useAuthStore } from '@/store/useAuthStore';
import { useStoriesStore } from '@/store/useStoryStore';

export default function App() {
  const {fetchStories} = useStoriesStore();

  const setUserFromFirebase = useAuthStore((state) => state.setUserFromFirebase);

  useEffect(() => {
    fetchStories();
  }, [fetchStories]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUserFromFirebase(user);
    });
    return () => unsubscribe();
  }, [setUserFromFirebase]);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicRoutes />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route element={<ProtectedRoutes />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/story/:id" element={<Story/>}/>
          <Route path="/story/:story_id/chapter/:chapter_id" element={<Chapter />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}