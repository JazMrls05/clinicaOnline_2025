import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SpinnerService {

  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();

  mostrar(){
    this.loadingSubject.next(true);
  }

  ocultar(){
    this.loadingSubject.next(false);
  }
}
