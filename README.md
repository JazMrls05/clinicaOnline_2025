
# ¡Bienvenido a la Clínica Online!

Una plataforma web que le permitirá tener todo el control en el manejo de su clínica. Desde el alta de diferentes tipos de usuarios, como gestión de turnos. Este sistema cuenta con 3 tipos de usuario: Especialista - paciente - administrador

## Sectores de la aplicación

### Bienvenida
En este sector se puede elegir entre acceder al sistema (Iniciar sesión) o crear un nuevo perfil (Registrarse)
![ Sector Bienvenida](public/imagenes/screen_bienvenida.png)
### Inicio de sesión
En esta sección podés tanto dirigirte al registro si todavía no tenés una cuenta, o si ya tenés una, tenés la posibilidad de hacer un acceso rápido a tu cuenta, apretando el botón inferior a la izquierda de la página
<img width="1920" height="921" alt="login" src="https://github.com/user-attachments/assets/b9adbe84-5d98-4bcc-80c7-500bc242da05" />
### Registro
Al entrar a la sección de registro, se nos da la opción de elegir hacer un registro de Paciente o un registro de Profesional/Especialista. 
![ Registro ](public/imagenes/screen_registro1.png)
![ Registro paciente](public/imagenes/screen_registro_paciente.png)
![ Registro especialista](public/imagenes/screen_registro_esp.png)
Cualquiera de los dos registros pasa por la verificación obligatoria de reCaptcha.
### Home
Dependiendo del perfil con el que ingresemos, el home nos mostrará los botones para acceder a las distintas secciones con las respectivas funciones
<img width="1920" height="921" alt="home-admin" src="https://github.com/user-attachments/assets/b6246d19-7011-4613-b4d2-3866b8165ec3" />
<img width="1919" height="921" alt="home-paciente" src="https://github.com/user-attachments/assets/4d9917c0-f107-46ab-8bc0-8dc28fbc8df4" />
<img width="1920" height="922" alt="home-esp" src="https://github.com/user-attachments/assets/93f85d70-9d6f-4fc4-9f57-5168b6523e36" />
### Mi perfil
Esta sección nos muestra una visualización de nuestros datos ingresados al sistema. Con la opción de poder ver nuestro historial clínica, y si quisieramos, la posibilidad de descargarlo en formato PDF
<img width="1920" height="1080" alt="perfil-paciente" src="https://github.com/user-attachments/assets/0abe19a2-9023-4600-a482-2469d600f802" />
En el caso de un perfil Especialista, tenemos el sub-sector Mis horarios, donde podemos cargar la disponibilidad de día y hora para las especialidades con las que contamos
<img width="1920" height="919" alt="perfil-esp" src="https://github.com/user-attachments/assets/3bbc83b3-5ce9-4ab6-9481-1469cfdbfd77" />
### Solicitar turnos
En esta sección el Paciente selecciona los campos para solicitar el turno de la especialidad que desee. En caso de ser perfil Administrador, se puede seleccionar el paciente para asignarle el turno 
<img width="1920" height="918" alt="solicitar-turno" src="https://github.com/user-attachments/assets/3084d6d5-e537-4773-bc4a-186709da11bb" />
### Mis turnos
Esta sección nos muestra los turnos solicitados con sus estados, y acciones que podemos realizar al respecto. En caso de que un Especialista finalize un turno, debe escribir los datos para la historia clínica y debe escribir una reseña obligatoriamente.
<img width="1920" height="922" alt="turnos-paciente" src="https://github.com/user-attachments/assets/2fba3591-bcf7-4b4f-8b48-58ffa2a07f08" />
<img width="1920" height="920" alt="turnos-esp" src="https://github.com/user-attachments/assets/418bee65-76e1-4138-a9cc-090965813c71" />
### Sección usuarios
A esta sección solo puede entrar el perfil Administrador, y nos muestra un listado de usuarios registrados. En el caso de especialistas, podemos habilitar o deshabilitar su cuenta. En el caso de los pacientes, podemos ver su historia cliníca.
Además, también tenemos la opción de registrar una cuenta con el perfil que queramos, y cuando creamos un especialista, se registra con la cuenta ya habilitada.
<img width="1920" height="921" alt="seecion-usuarios" src="https://github.com/user-attachments/assets/607a7642-9846-461f-a0e3-f4751e91019a" />
### Sección pacientes
A esta sección solo puede entrar un perfil Especialista: este puede seleccionar un paciente, que ya se haya atendido con ese especialista, y puede ver su historial clínico
<img width="1920" height="921" alt="seccion-pacientes" src="https://github.com/user-attachments/assets/cfaf90ea-ee92-4b97-a958-6f3c13228e3c" />
### Estadísticas e informes
Una sección de información acerca de los logueos al sistema y promedios con respecto a los turnos y profesionales de la clínica plasmados en gráficos de torta y barra. La información de los gráficos de torta puede ser filtrada por un rango de fechas. Todos los informes pueden ser descargados en formato XSXL (hoja de cálculo / excel)
<img width="1920" height="920" alt="estadisticas" src="https://github.com/user-attachments/assets/222dd2ea-f016-46bb-b185-7c0398ffda45" />
## Horarios de la clínica
- **Lunes a Viernes**: de 8:00 a 19:00
- **Sábado**: de 8:00 a 14:00 

## Construcción y deploy 
 Esta aplicación está construida con **Angular v19**; Autenticación de usuarios y gestión de datos con la base de datos de **Supabase**; y está deployada con **Firebase**
