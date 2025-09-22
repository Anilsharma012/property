import { useState } from "react";
import { initInvisibleRecaptcha, sendOtp, verifyOtp, onAuth } from "@/lib/firebase";

export default function PhoneOTPAuth() {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"input" | "otp">("input");

  onAuth((u) => { if (u) window.location.href = "/"; });

  const handleSend = async () => {
    try {
      initInvisibleRecaptcha("recaptcha-container");
      const p = phone.startsWith("+") ? phone : `+91${phone.replace(/\D/g, "")}`;
      await sendOtp(p);
      setStep("otp");
    } catch (e: any) {
      alert(e?.message || "Failed to send OTP");
    }
  };

  const handleVerify = async () => {
    try {
      await verifyOtp(code.trim());
    } catch (e: any) {
      alert(e?.message || "Invalid OTP");
    }
  };

  return (
    <div>
      {step === "input" ? (
        <div>
          <input
            placeholder="+91XXXXXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <button id="recaptcha-container" onClick={handleSend}>Send OTP</button>
        </div>
      ) : (
        <div>
          <input
            placeholder="Enter 6-digit OTP"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <button onClick={handleVerify}>Verify & Sign in</button>
        </div>
      )}
      <div id="recaptcha-container" style={{ minHeight: 1 }} />
    </div>
  );
}
