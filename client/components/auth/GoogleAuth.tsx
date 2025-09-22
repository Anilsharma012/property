import { signInWithGoogle, onAuth } from "@/lib/firebase";

export default function GoogleAuthButton() {
  onAuth((u) => { if (u) window.location.href = "/"; });

  return (
    <button onClick={() => signInWithGoogle()}>
      Continue with Google
    </button>
  );
}
