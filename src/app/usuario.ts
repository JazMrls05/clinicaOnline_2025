export class Usuario {
    email: string;
    clave: string;
    nombre?: string;
    apellido?:string;
    edad?:number;
    dni?:string;
    
    constructor(email:string, clave: string, nombre?: string,apellido?: string, edad?:number, dni?:string){
        this.email = email;
        this.clave = clave;
        this.nombre = nombre;
        this.apellido = apellido;
        this.edad = edad;
        this.dni = dni;
    }
}
