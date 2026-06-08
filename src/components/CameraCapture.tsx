/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { Camera, RefreshCw, X, ShieldAlert, Upload } from 'lucide-react';
import { compressImage } from '../utils/imageCompressor';

interface CameraCaptureProps {
  onCapture: (base64Image: string) => void;
  onClose: () => void;
}

export default function CameraCapture({ onCapture, onClose }: CameraCaptureProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [activeDeviceId, setActiveDeviceId] = useState<string>('');

  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Inicializa a câmera
  useEffect(() => {
    async function setupCamera() {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        // Primeiro solicita permissão
        const initialStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        initialStream.getTracks().forEach(track => track.stop()); // Para para reativar de forma limpa abaixo

        // Lista dispositivos de vídeo
        const allDevices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = allDevices.filter(d => d.kind === 'videoinput');
        setDevices(videoDevices);

        if (videoDevices.length > 0) {
          // Prefere câmera traseira (environment) se disponível
          const backCam = videoDevices.find(d => d.label.toLowerCase().includes('back') || d.label.toLowerCase().includes('traseira'));
          const selectedId = backCam ? backCam.deviceId : videoDevices[0].deviceId;
          setActiveDeviceId(selectedId);
          await startVideoStream(selectedId);
        } else {
          await startVideoStream();
        }
      } catch (err: any) {
        console.error('Erro ao acessar a câmera:', err);
        setErrorMsg(
          'Não foi possível acessar sua câmera. Se estiver no visualizador do editor, tente abrir o app em uma Nova Guia para conceder permissão, ou use o envio de arquivo tradicional.'
        );
        setIsLoading(false);
      }
    }

    setupCamera();

    return () => {
      stopCamera();
    };
  }, []);

  const startVideoStream = async (deviceId?: string) => {
    setIsLoading(true);
    setErrorMsg(null);
    stopCamera();

    try {
      const constraints: MediaStreamConstraints = {
        video: deviceId
          ? { deviceId: { exact: deviceId } }
          : { facingMode: 'environment' }
      };

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play().catch(e => console.error("Erro tocando vídeo", e));
      }
      setIsLoading(false);
    } catch (err: any) {
      console.error('Erro ao iniciar stream:', err);
      // Fallback para qualquer webcam disponível
      try {
        const fallbackStream = await navigator.mediaDevices.getUserMedia({ video: true });
        setStream(fallbackStream);
        if (videoRef.current) {
          videoRef.current.srcObject = fallbackStream;
          videoRef.current.play().catch(e => console.error("Erro tocando vídeo fallback", e));
        }
        setIsLoading(false);
      } catch (e) {
        setErrorMsg('Erro de permissão da câmera ou dispositivo ocupado.');
        setIsLoading(false);
      }
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const switchCamera = async () => {
    if (devices.length <= 1) return;
    const currentIndex = devices.findIndex(d => d.deviceId === activeDeviceId);
    const nextIndex = (currentIndex + 1) % devices.length;
    const nextDevice = devices[nextIndex];
    setActiveDeviceId(nextDevice.deviceId);
    await startVideoStream(nextDevice.deviceId);
  };

  const capturePhoto = async () => {
    if (!videoRef.current) return;

    try {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Desenhar frame do vídeo
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Obter como base64
      const fullBase64 = canvas.toDataURL('image/jpeg');

      // Comprimir com nossa biblioteca para poupar espaço
      const compressed = await compressImage(fullBase64);
      onCapture(compressed);
      stopCamera();
    } catch (err) {
      console.error('Falha ao capturar imagem:', err);
      setErrorMsg('Falha ao processar imagem capturada.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex flex-col items-center justify-center p-4">
      <div className="bg-neutral-900 border border-neutral-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative flex flex-col h-[85vh] sm:h-auto max-h-[700px]">
        {/* Header */}
        <div className="p-4 border-b border-neutral-800 flex justify-between items-center bg-neutral-950">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-emerald-400" />
            <h3 className="font-semibold text-white">Tirar Foto</h3>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            id="close-camera"
            className="p-1 px-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white transition duration-150"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Câmera / Área de Erro */}
        <div className="flex-1 bg-neutral-950 relative flex items-center justify-center overflow-hidden min-h-[300px]">
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-950 z-10 text-neutral-400">
              <RefreshCw className="w-10 h-10 animate-spin text-emerald-500 mb-2" />
              <span>Iniciando câmera...</span>
            </div>
          )}

          {errorMsg ? (
            <div className="p-6 text-center max-w-sm flex flex-col items-center">
              <div className="p-3 bg-rose-500/10 text-rose-400 rounded-full mb-3">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <p className="text-sm text-neutral-300 font-medium mb-4">{errorMsg}</p>
              <div className="text-xs text-neutral-500 space-y-2 leading-relaxed bg-neutral-900 p-3 rounded-xl border border-neutral-800">
                <p>💡 <span className="font-semibold text-neutral-400">Dica:</span> Se estiver usando o iframe integrado, clique no botão de <strong>Abrir em uma Nova Aba</strong> no topo direito da tela.</p>
                <p>Isso permite que o navegador te pergunte sobre permissões de câmera nativamente.</p>
              </div>
            </div>
          ) : (
            <video
              ref={videoRef}
              id="camera-video-preview"
              playsInline
              muted
              className="w-full h-full object-cover max-h-[480px]"
            />
          )}
        </div>

        {/* Controles da câmera */}
        {!errorMsg && !isLoading && (
          <div className="p-6 bg-neutral-950 border-t border-neutral-900 flex justify-around items-center gap-4">
            {devices.length > 1 ? (
              <button
                onClick={switchCamera}
                id="camera-switch-btn"
                className="p-3 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-800 active:scale-95 transition"
                title="Trocar câmera"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            ) : (
              <div className="w-11" /> // Spacer
            )}

            <button
              onClick={capturePhoto}
              id="camera-capture-trigger"
              className="flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500 text-neutral-900 font-bold active:scale-90 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 transition group"
              title="Tirar Foto"
            >
              <div className="w-14 h-14 rounded-full border-2 border-neutral-900 flex items-center justify-center transition group-hover:scale-105">
                <div className="w-5 h-5 rounded-full bg-neutral-900" />
              </div>
            </button>

            <button
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="p-3 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-rose-400 hover:bg-rose-500/10 active:scale-95 transition"
              title="Cancelar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
