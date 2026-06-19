import { Injectable, inject } from '@angular/core';

import {
  Auth,
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  user
} from '@angular/fire/auth';

import {
  Firestore,
  doc,
  setDoc,
  getDoc
} from '@angular/fire/firestore';

import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private auth = inject(Auth);
  private firestore = inject(Firestore);

  // Observable del usuario autenticado
  user$: Observable<User | null> = user(this.auth);

  async registrar(
    email: string,
    contrasena: string,
    nombreUsuario: string
  ): Promise<User> {

    try {
      const credenciales =
        await createUserWithEmailAndPassword(
          this.auth,
          email,
          contrasena
        );

      const uid = credenciales.user.uid;

      const docRef = doc(
        this.firestore,
        `usuarios/${uid}`
      );

      await setDoc(docRef, {
        correo: email,
        nombreUsuario: nombreUsuario,
        rol: 'estudiante',
        fechaCreacion: new Date().toISOString()
      });

      return credenciales.user;

    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async login(
    email: string,
    contrasena: string
  ): Promise<User> {

    try {
      const credenciales =
        await signInWithEmailAndPassword(
          this.auth,
          email,
          contrasena
        );

      return credenciales.user;

    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async obtenerPerfilUsuario(uid: string) {

    const docRef = doc(
      this.firestore,
      `usuarios/${uid}`
    );

    const snap = await getDoc(docRef);

    return snap.exists()
      ? snap.data()
      : null;
  }

  async logout(): Promise<void> {
    return await signOut(this.auth);
  }
}

