"use client";

import { useActionState } from "react";
import { loginCoachAction, type CoachLoginState } from "@/app/actions/coach-auth";
import Link from "next/link";

export function CoachLoginForm() {
  const [state, action, pending] = useActionState<CoachLoginState, FormData>(loginCoachAction, {});

  return (
    <form className="card" action={action}>
      <div className="field">
        <label htmlFor="password">Panel şifresi</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      {state.error ? <div className="error">{state.error}</div> : null}
      <div className="row">
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Giriş..." : "Giriş yap"}
        </button>
        <Link className="btn" href="/">
          Vazgeç
        </Link>
      </div>
    </form>
  );
}
