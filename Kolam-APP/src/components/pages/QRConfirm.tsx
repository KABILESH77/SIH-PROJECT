// import React, { useEffect, useState } from 'react';
// import { useSearchParams,useNavigate } from 'react-router-dom';
// import api from '../../services/api';
// import { toast } from 'sonner';
// import KolamLoader from '../ui/kolam-loader';

// const QRConfirm: React.FC = () => {
//   const [searchParams] = useSearchParams();
//   const token = searchParams.get('token');
//   const [loading, setLoading] = useState(false);

//   const handleConfirm = async () => {
//     setLoading(true);
//     try {
//       // phone must be authenticated so api client should send Authorization header
//       const res = await api.post('/qr/confirm', { token });
//       if (res.data?.success) {
//         toast.success('QR login approved. You can switch to your desktop.');
//       } else {
//         toast.error(res.data?.message || 'Failed to approve');
//       }
//     } catch (err) {
//       console.error(err);
//       toast.error('Error approving QR login');
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (!token) return <div>Missing token</div>;

//   return (
//     <div className="p-4">
//       <h2 className="text-lg font-semibold">Approve sign-in?</h2>
//       <p className="text-sm mb-4">Approve the login attempt for this device?</p>
//       <button onClick={handleConfirm} className="btn" disabled={loading}>
//         {loading ? <KolamLoader size={24}/> : 'Approve'}
//       </button>
//     </div>
//   );
// };

// export default QRConfirm;
// import React, { useState } from 'react';
// import { useSearchParams, useNavigate } from 'react-router-dom';
// import apiService from '../../services/api';
// import { toast } from 'sonner';
// import KolamLoader from '../ui/kolam-loader';

// const QRConfirm: React.FC = () => {
//   const [searchParams] = useSearchParams();
//   const navigate = useNavigate();
//   const token = searchParams.get('token');

//   const [loading, setLoading] = useState(false);

//   const handleConfirm = async () => {
//     if (!token) {
//       toast.error("Invalid QR token");
//       return;
//     }

//     setLoading(true);

//     try {
//       const res = await apiService.request<any>('/api/qr/confirm', {
//         method: 'POST',
//         body: JSON.stringify({ token }),
//       });

//       if (res.success) {
//         toast.success('QR login approved! You may return to your main device.');
//         setTimeout(() => navigate('/login'), 1500);
//       } else {
//         toast.error(res.message || 'Unable to verify QR login');
//       }
//     } catch (err: any) {
//       console.error(err);
//       toast.error(err.message || 'Something went wrong');
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (!token) {
//     return (
//       <div className="flex items-center justify-center min-h-screen text-red-600 text-xl font-semibold">
//         Invalid or missing QR token
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
//       <h2 className="text-2xl font-bold mb-2 text-[#7a1f3d]">Approve This Login?</h2>
//       <p className="text-gray-600 mb-6">
//         You're trying to sign in on another device. Approve the request to continue.
//       </p>

//       <button
//         onClick={handleConfirm}
//         disabled={loading}
//         className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#7a1f3d] to-[#d9a441] text-white font-semibold shadow-lg hover:opacity-90"
//       >
//         {loading ? <KolamLoader size={28} message="Approving..." /> : 'Approve Login'}
//       </button>

//       <p className="text-sm text-gray-500 mt-4">
//         Only approve this if you initiated the login.
//       </p>
//     </div>
//   );
// };

// export default QRConfirm;
import React, { useState, useEffect } from "react";
import apiService from "../../services/api";
import { toast } from "sonner";
import KolamLoader from "../ui/kolam-loader";
import { ContentCard } from "../ui/content-card";

const QRConfirm: React.FC = () => {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Extract token from URL query parameters
    const urlParams = new URLSearchParams(window.location.search);
    const tokenFromUrl = urlParams.get("token");
    setToken(tokenFromUrl);
  }, []);

  const handleConfirm = async () => {
    if (!token) return toast.error("Missing token");

    setLoading(true);
    try {
      const res = await apiService.confirmQR(token);

      if (res.success) {
        toast.success("QR login approved! You can switch to your desktop.");
      } else {
        toast.error(res.message || "Failed to approve");
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Error approving QR login");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-600 text-xl font-semibold">
        Missing or invalid QR token
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full animate-kolamFadeIn">
        <ContentCard
          title="Approve This Login?"
          content="You're trying to sign in on another device. Approve the request to continue."
          variant="small"
          align="center"
          className="mb-6"
        />

        <button
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#7a1f3d] to-[#d9a441] text-white font-semibold shadow-lg hover:from-[#6b1b35] hover:to-[#c69537] transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          onClick={handleConfirm}
          disabled={loading}
        >
          {loading ? <KolamLoader message="Approving..." /> : "Approve Login"}
        </button>

        <p className="text-sm text-gray-500 mt-4">
          Only approve this if you initiated the login.
        </p>
      </div>
    </div>
  );
};

export default QRConfirm;
