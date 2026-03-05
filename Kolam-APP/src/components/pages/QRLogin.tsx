import React, { useEffect, useState } from 'react';
import { QRCodeCanvas } from "qrcode.react";
import apiService from '../../services/api';
import KolamLoader from '../ui/kolam-loader';
import { toast } from 'sonner';
import { ContentCard } from '../ui/content-card';

const QRLogin: React.FC = () => {
  const [token, setToken] = useState<string | null>(null);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [polling, setPolling] = useState<any>(null);

  useEffect(() => {
    let mounted = true;
    const createSession = async () => {
      try {
        const res = await apiService.generateQR();
        if (mounted && res.data?.token) {
          setToken(res.data.token);
          setQrUrl(res.data.qrUrl);
          setLoading(false);
        }
      } catch (err) {
        console.error('QR generate error', err);
        toast.error('Failed to generate QR code. Please try again.');
        setLoading(false);
      }
    };
    createSession();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!token) return;
    // start polling
    const id = setInterval(async () => {
      try {
        const res = await apiService.checkQRStatus(token);
        if (res.data?.approved && res.data?.jwt) {
          // save JWT, redirect, stop polling
          localStorage.setItem('kolamToken', res.data.jwt);
          clearInterval(id);
          toast.success('Login successful! Redirecting...');
          setTimeout(() => {
            window.location.href = '/dashboard';
          }, 1000);
        } else if (res.data?.expired) {
          clearInterval(id);
          toast.error('QR expired. Please generate a new QR.');
          setLoading(true);
          // Regenerate QR
          try {
            const newRes = await apiService.generateQR();
            if (newRes.data?.token) {
              setToken(newRes.data.token);
              setQrUrl(newRes.data.qrUrl);
              setLoading(false);
            }
          } catch (err) {
            console.error('QR regenerate error', err);
          }
        }
      } catch (err) {
        console.error('QR status error', err);
      }
    }, 2000);
    setPolling(id);
    return () => clearInterval(id);
  }, [token]);

  if (loading) return <KolamLoader message="Generating QR..." />;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full animate-kolamFadeIn">
        <ContentCard
          title="Sign in with QR"
          content="Scan this QR with your Kolam mobile session to login"
          variant="small"
          align="center"
          className="mb-4"
        />
        {qrUrl ? (
          <>
            <div className="flex justify-center mb-4">
              <QRCodeCanvas value={qrUrl} size={220} />
            </div>
            <button
              onClick={() => {
                setLoading(true);
                window.location.reload(); // regenerate by reloading page (simple)
              }}
              className="mt-4 w-full px-4 py-2 rounded-lg bg-gradient-to-r from-[#7a1f3d] to-[#d9a441] text-white font-semibold shadow-lg hover:from-[#6b1b35] hover:to-[#c69537] transition-colors"
            >
              Regenerate QR
            </button>
          </>
        ) : (
          <p className="text-center text-red-600">Unable to create QR. Please try again.</p>
        )}
      </div>
    </div>
  );
};

export default QRLogin;
