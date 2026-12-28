import { MotionConfig } from 'framer-motion'
import { Background } from './components/layout/Background'
import { Footer } from './components/layout/Footer'
import { Navbar } from './components/layout/Navbar'
import { About } from './components/sections/About'
import { Contact } from './components/sections/Contact'
import { Experience } from './components/sections/Experience'
import { Hero } from './components/sections/Hero'
import { Projects } from './components/sections/Projects'
import { Skills } from './components/sections/Skills'
import { MusicPlayer } from './components/ui/MusicPlayer'

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="relative min-h-screen overflow-x-clip">
        <a href="#main" className="skip-link">
          Lewati ke konten utama
        </a>

        <Background />
        <Navbar />

        <main id="main" tabIndex={-1} className="outline-none">
          <Hero />
          <About />
          <Skills />
          <Projects />
          <Experience />
          <Contact />
        </main>

        <Footer />
        <MusicPlayer />
      </div>
    </MotionConfig>
  )
}

export default App
