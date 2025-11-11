import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
//Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
// Forms
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { Usuario } from '../../usuario';
import { SupabaseService } from '../../servicios/supabase.service';
import { Router, RouterLink } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import Swal from 'sweetalert2';
import { SpinnerComponent } from "../spinner/spinner.component";
import { SpinnerService } from '../../servicios/spinner.service';
import { trigger, transition, style, animate } from '@angular/animations';
import { RecaptchaModule, RecaptchaFormsModule } from 'ng-recaptcha';

@Component({
  selector: 'app-registro',
  imports: [MatCardModule, MatSelectModule, MatInputModule, MatButtonModule, MatIconModule, RouterLink,
    MatFormFieldModule, FormsModule, CommonModule, ReactiveFormsModule, SpinnerComponent, RecaptchaModule,
  RecaptchaFormsModule],
  templateUrl: './registro.component.html',
  styleUrl: './registro.component.css',
  animations: [
    trigger('fadeInOut', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('400ms ease-out', style({ opacity: 1 }))
      ]),
      transition(':leave', [
        animate('400ms ease-in', style({ opacity: 0 }))
      ])
    ])
  ]
  })
export class RegistroComponent {
  usuario!: Usuario;
  registroForm: FormGroup;
  especialidades: string[] = ['Cardiología', 'Dermatología', 'Clínica Médica','Nutrición','Pediatría','Neumonología',
    'Obstetricia','Ginecología','Otorrinolaringología','Urología','Traumatología','Neurología','Oftalmología','Flebología','Kinesiología',
    'Alergia','Cirugía','Diabetología','Gastroenterología','Hepatología','Hematología','Infectología','Oncología','Nefrología','Psicología'
  ];
  nuevaEspecialidad = '';
  imagenesPacienteBase64: string[] = [];
  imagenEspecialistaBase64 = '';
  perfilSeleccionado: string | null = null;
  constructor(private fBuilder: FormBuilder, private supabase: SupabaseService,
    private router: Router, private snackBar: MatSnackBar, private spinner: SpinnerService){
      
    this.registroForm = this.fBuilder.group({
      recaptcha: ['', Validators.required],
      perfil: ['paciente', Validators.required],
      nombre: ['', Validators.required],
      apellido: ['', Validators.required],
      edad: ['', Validators.compose([
        Validators.required , Validators.min(1)])],
      dni: ['', Validators.compose([
        Validators.required , Validators.minLength(7), Validators.maxLength(8)])],
      email: ['', [Validators.required, Validators.email]],
      clave: ['',[Validators.required , Validators.minLength(6)]],
      obraSocial: [''], 
      imagenes: [null],
      especialidad: [''],
      imagen:[null]
      });
      
  }

  ngOnInit() {
    this.especialidades.sort();
    this.registroForm.get('perfil')?.valueChanges.subscribe((perfil) => {
      const edadControl = this.registroForm.get('edad');
      if (perfil === 'paciente') {
        edadControl?.setValidators([Validators.required, Validators.min(0)]);
        this.registroForm.get('obraSocial')?.setValidators([Validators.required]);
        this.registroForm.get('especialidad')?.clearValidators();
      } else if (perfil === 'especialista') {
        edadControl?.setValidators([Validators.required, Validators.min(18)]);
        this.registroForm.get('especialidad')?.setValidators([Validators.required]);
        this.registroForm.get('obraSocial')?.clearValidators();
      }
      this.registroForm.get('obraSocial')?.updateValueAndValidity();
      this.registroForm.get('imagenes')?.updateValueAndValidity();
      this.registroForm.get('especialidad')?.updateValueAndValidity();
      this.registroForm.get('imagen')?.updateValueAndValidity();
      Object.keys(this.registroForm.controls).forEach(ctrl => {
        this.registroForm.get(ctrl)?.updateValueAndValidity({ onlySelf: true, emitEvent: false });
      });


      this.imagenesPacienteBase64 = [];
      this.imagenEspecialistaBase64 = '';
    });

    const perfilControl = this.registroForm.get('perfil');
    perfilControl?.setValue(perfilControl.value,{ emitEvent: true});
  }

    mostrarMensaje(mensaje: string, duracionMs: number = 3000) {
    this.snackBar.open(mensaje, 'Cerrar', {
      duration: duracionMs,
      horizontalPosition: 'center',
      verticalPosition: 'bottom'
    });
  }

  agregarEspecialidad() {
    const especialidadTrim = this.nuevaEspecialidad.trim();

    if (especialidadTrim) {
      const especialidadFormateada = especialidadTrim.charAt(0).toUpperCase() + especialidadTrim.slice(1);
      this.especialidades.push(especialidadFormateada);
      this.registroForm.get('especialidades')?.setValue(especialidadFormateada);
      this.nuevaEspecialidad = '';
      this.especialidades.sort();
    }
  }
  
  async onImagenPacienteSeleccionadas(event: any){
    const files: FileList = event.target.files;
    this.imagenesPacienteBase64 = [];

    for (let i = 0; i < files.length; i++){
      const archivo = files[i];
      const base64 = await this.convertirABase64(archivo);
      this.imagenesPacienteBase64.push(base64);
    }
    console.log('Base64 cargado:', this.imagenesPacienteBase64);
  }

  async onImagenEspecialistaSeleccionada(event: any){
    const archivo = event.target.files[0];
    if(!archivo) return;
    this.imagenEspecialistaBase64 = await this.convertirABase64(archivo);
  }

  convertirABase64(archivo: File): Promise<string>{
    return new Promise((resolve, reject) => {
      const lector = new FileReader();
      lector.readAsDataURL(archivo);
      lector.onload = () => resolve(lector.result as string);
      lector.onerror = error => reject(error);
    });
  }

  async validarDatos() {
    const nombre = this.registroForm.get('nombre')?.value?.trim() || '';
    const apellido = this.registroForm.get('apellido')?.value?.trim() || '';
    const obraSocial = this.registroForm.get('obraSocial')?.value?.trim() || '';

    this.registroForm.get('nombre')?.setValue(nombre);
    this.registroForm.get('apellido')?.setValue(apellido);
    this.registroForm.get('obraSocial')?.setValue(obraSocial);

    if (this.registroForm.valid) {
      const datos = this.registroForm.value;
      const datosUsuario: any = {
        ...datos,
        imagenes: this.imagenesPacienteBase64,
        imagen: this.imagenEspecialistaBase64
      };

      // 🧠 Validación imágenes
      if (datos.perfil === 'paciente' && this.imagenesPacienteBase64.length < 2) {
        this.mostrarMensaje('Debes subir las 2 imágenes de perfil');
        return;
      } else if (datos.perfil === 'especialista' && !this.imagenEspecialistaBase64) {
        this.mostrarMensaje('Debes subir la imagen de perfil del especialista');
        return;
      }

      this.spinner.mostrar();
      try {
        const existeDni = await this.supabase.dniExiste(datos.dni);

        if (existeDni) {
          this.spinner.ocultar();
          Swal.fire({
            icon: 'error',
            title: 'DNI existente',
            text: 'Ya hay un usuario registrado con ese DNI.',
            heightAuto: false
          });
          return;
        }

        await this.supabase.registrar(datosUsuario);

        if (!this.registroForm.get('recaptcha')?.value) {
          this.mostrarMensaje('Por favor, verificá el reCAPTCHA');
          console.error('falta captcha');
          return;
        }

        switch (datos.perfil) {
          case 'paciente':
            Swal.fire({
              icon: 'success',
              title: '¡¡Usuario registrado!!',
              text: 'Confirme su correo electrónico para habilitar la cuenta',
              heightAuto: false
            });
            break;
          case 'especialista':
            Swal.fire({
              icon: 'success',
              title: '¡¡Usuario registrado!!',
              text: 'Confirme su correo electrónico y espere la autorización de su cuenta.',
              heightAuto: false
            });
            break;
        }

        this.registroForm.reset();

      } catch (error: any) {
        console.error('Error al registrar: ', error);

        const errorMsg = (error?.message || error?.error_description || '').toLowerCase();

        if (errorMsg.includes('duplicate key value') && errorMsg.includes('usuarios_email_key')) {
          Swal.fire({
            icon: 'error',
            title: 'Correo existente',
            text: 'Ya existe un usuario registrado con este correo electrónico.',
            heightAuto: false
          });
        } else if (errorMsg.includes('user already registered')) {
          Swal.fire({
            icon: 'error',
            title: 'Correo existente',
            text: 'Este correo ya tiene una cuenta registrada.',
            heightAuto: false
          });
        } else if (errorMsg.includes('dni existente') || errorMsg.includes('dni ya está')) {
          Swal.fire({
            icon: 'error',
            title: 'DNI existente',
            text: 'Ya hay un usuario registrado con ese DNI.',
            heightAuto: false
          });
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Ocurrió un error inesperado. Intente nuevamente.',
            heightAuto: false
          });
        }
          }finally {
            this.spinner.ocultar();
          }

    } else {
      this.registroForm.markAllAsTouched();
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Todos los campos son obligatorios.',
        heightAuto: false
      });
    }
  }

  seleccionarPerfil(perfil: string) {
    this.perfilSeleccionado = perfil;
    this.registroForm.get('perfil')?.setValue(perfil);
  }

}
