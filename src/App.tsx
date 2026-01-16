
import { ArtworksTable } from './components/ArtworksTable'
import { useEffect, useRef } from 'react';

function App() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 1.0;
    }
  }, []);

  return (
    <>
      <div className="video-background-container">
        <div className="video-overlay"></div>
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          className="video-background"
        >
          <source src="https://res.cloudinary.com/di9eeahdy/video/upload/v1768536282/darkage_final_pztlho.webm" type="video/webm" />
          Your browser does not support the video tag.
        </video>
      </div>
      <div className="min-h-screen w-full p-4 md:p-6 lg:p-8 flex flex-column gap-6 text-white relative z-1">
        <div className="max-w-7xl w-full mx-auto flex flex-column gap-5">
          {/* Hero Header */}
          <header className="text-center py-6 header-animate flex flex-column gap-2 align-items-center justify-content-center">
            <div className="glass-card px-4 py-2 inline-flex mb-2">
              <span className="text-purple-300 text-sm font-semibold tracking-wider uppercase">Internship Assignment</span>
            </div>
            <h1 className="m-0 text-5xl md:text-7xl font-bold text-transparent bg-clip-text"
              style={{
                backgroundImage: 'linear-gradient(135deg, #fff 0%, #c084fc 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
              Art Institute
            </h1>
            <p className="m-0 text-gray-400 text-lg max-w-2xl">
              Explore the vast collection of artworks from the Art Institute of Chicago.
              Select and manage your favorite pieces with our advanced table interface.
            </p>
          </header>

          <main>
            <ArtworksTable />
          </main>

          <footer className="text-center text-gray-400 text-sm py-6 flex flex-column gap-2">
            <div>
              Built with <span className="text-purple-400">React, Vite & PrimeReact</span> by
              <span className="text-white font-semibold ml-1">Mahesh Thakur</span>
            </div>
            <div className="flex gap-4 justify-content-center align-items-center mt-1">
              <a href="https://www.linkedin.com/in/mahesh-thakur-a63304352/" target="_blank" rel="noopener noreferrer"
                className="no-underline text-gray-400 hover:text-white transition-colors flex align-items-center gap-1">
                <i className="pi pi-linkedin"></i> LinkedIn
              </a>
              <span className="text-gray-600">|</span>
              <a href="mailto:maheshthakurharishankar@gmail.com"
                className="no-underline text-gray-400 hover:text-white transition-colors flex align-items-center gap-1">
                <i className="pi pi-envelope"></i> maheshthakurharishankar@gmail.com
              </a>
            </div>
          </footer>
        </div>
      </div>
    </>
  )
}

export default App
