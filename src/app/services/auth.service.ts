import { Injectable, inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { authState, signOut } from '@angular/fire/auth';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from '@angular/fire/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private auth = inject(Auth);

  user$ = authState(this.auth);

  login(email: string, password: string) {
    return signInWithEmailAndPassword(this.auth, email, password);
  }

  registrar(email: string, password: string, nombreUsuario: string) {
    return createUserWithEmailAndPassword(this.auth, email, password);
  }

  logout() {
    return signOut(this.auth);
  }

  async obtenerPerfilUsuario(uid: string) {
    return null;
  }
}