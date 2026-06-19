import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';

import {
  IonContent,
  IonButton,
  IonInput,
  IonCard,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonIcon,
  LoadingController,
  AlertController
} from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';
import {
  mailOutline,
  lockClosedOutline,
  personOutline,
  eyeOutline,
  eyeOffOutline
} from 'ionicons/icons';

import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,

    IonContent,
    IonButton,
    IonInput,
    IonCard,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonIcon
  ]
})
export class LoginPage implements OnInit {

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private loadingCtrl = inject(LoadingController);
  private alertCtrl = inject(AlertController);

  formulario!: FormGroup;
  esRegistro = false;
  verContrasena = false;

  constructor() {
    addIcons({
      mailOutline,
      lockClosedOutline,
      personOutline,
      eyeOutline,
      eyeOffOutline
    });
  }

  ngOnInit() {
    this.inicializarFormulario();
  }

  inicializarFormulario() {
    this.formulario = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      nombreUsuario: ['']
    });
  }

  alternarModo() {
    this.esRegistro = !this.esRegistro;
    const control = this.formulario.get('nombreUsuario');

    if (this.esRegistro) {
      control?.setValidators([
        Validators.required,
        Validators.minLength(3)
      ]);
    } else {
      control?.clearValidators();
      control?.setValue('');
    }

    control?.updateValueAndValidity();
  }

  async enviarFormulario() {
    if (this.formulario.invalid) return;

    const { email, password, nombreUsuario } = this.formulario.value;

    const loading = await this.loadingCtrl.create({
      message: this.esRegistro ? 'Procesando registro...' : 'Validando acceso...',
      spinner: 'crescent'
    });

    await loading.present();

    try {
      if (this.esRegistro) {
        await this.authService.registrar(email, password, nombreUsuario);

        await this.mostrarAlerta(
          'Registro Exitoso',
          'La cuenta ha sido creada correctamente.'
        );
      } else {
      await this.authService.login(email, password);
      }

      await this.router.navigate(['/home']);

    } catch (error: any) {
      await this.mostrarAlerta(
        'Error de autenticación',
        this.traducirError(error.code)
      );
    } finally {
      loading.dismiss();
    }
  }

  private async mostrarAlerta(titulo: string, mensaje: string) {
    const alert = await this.alertCtrl.create({
      header: titulo,
      message: mensaje,
      buttons: ['Aceptar']
    });

    await alert.present();
  }

  private traducirError(codigo: string): string {
    switch (codigo) {
      case 'auth/invalid-credential':
        return 'Credenciales incorrectas.';
      case 'auth/email-already-in-use':
        return 'El correo ya está registrado.';
      case 'auth/weak-password':
        return 'La contraseña debe tener mínimo 6 caracteres.';
      case 'auth/invalid-email':
        return 'El correo no es válido.';
      case 'permission-denied':
      case 'firestore/permission-denied':
        return 'No tienes permisos en Firestore.';
      case 'unavailable':
        return 'Firestore no está disponible.';
      default:
        return `Error: ${codigo}`;
    }
  }
}