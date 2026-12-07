import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import {
  DotLottieReact as DotLottieWebGL,
  setWasmUrl as setWebGLWasmUrl,
} from '@lottiefiles/dotlottie-react/webgl';
import {
  DotLottieReact as DotLottie2D,
  setWasmUrl as set2DWasmUrl,
} from '@lottiefiles/dotlottie-react';
import webglWasmUrl from '@lottiefiles/dotlottie-web/webgl/dotlottie-player.wasm?url';
import canvasWasmUrl from '@lottiefiles/dotlottie-web/dotlottie-player.wasm?url';
import notFoundLottie from '../../assets/404 Error.lottie';
import useAuth from '../../modules/auth/hooks/useAuth';
import { ROUTES } from '../../utils/constants';
import { getFirstAllowedRoute } from '../../utils/permissions';

const isWebGLAvailable = (() => {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGL2RenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
})();

if (isWebGLAvailable) {
  setWebGLWasmUrl(webglWasmUrl);
} else {
  set2DWasmUrl(canvasWasmUrl);
}

const LottiePlayer = isWebGLAvailable ? DotLottieWebGL : DotLottie2D;

export function NotFoundPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const homePath = isAuthenticated
    ? getFirstAllowedRoute(user) || ROUTES.DASHBOARD
    : ROUTES.SIGNIN;

  const renderConfig = useMemo(
    () => ({
      autoResize: true,
      devicePixelRatio:
        typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1,
    }),
    []
  );

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-b from-[#fcfaf4] via-[#f6f4ed] to-[#efe7d7] text-[#2c1b15] flex flex-col items-center justify-center px-4 py-8 font-sans antialiased">
      {/* Soft ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[58%] w-[min(90vw,720px)] h-[min(90vw,720px)] rounded-full bg-[#e8bb65]/15 blur-3xl will-change-transform"
      />

      <div className="relative z-10 w-full max-w-4xl flex flex-col items-center text-center">
        {/* Full-stage GPU-accelerated Lottie Animation */}
        <div className="w-full max-w-[780px] aspect-[3230/1959] max-h-[58vh] flex items-center justify-center will-change-transform">
          <LottiePlayer
            src={notFoundLottie}
            loop
            autoplay
            useFrameInterpolation
            renderConfig={renderConfig}
            layout={{ fit: 'contain', align: [0.5, 0.5] }}
            className="w-full h-full"
          />
        </div>

        {/* Minimal clean title & actions */}
        <h1 className="-mt-2 sm:-mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#2c1b15]">
          Page not found
        </h1>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#dfd5c3] bg-white/85 backdrop-blur-sm hover:bg-white text-xs sm:text-sm font-semibold text-[#2c1b15] shadow-2xs transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go back</span>
          </button>

          <button
            type="button"
            onClick={() => navigate(homePath, { replace: true })}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#2c1b15] hover:bg-[#432b22] text-white text-xs sm:text-sm font-semibold shadow-md transition-all cursor-pointer"
          >
            <Home className="w-4 h-4 text-[#cca04b]" />
            <span>{isAuthenticated ? 'Back to Console' : 'Go to Sign in'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
