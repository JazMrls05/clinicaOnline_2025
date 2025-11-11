import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';

// @ts-ignore
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
Object.assign(pdfMake, { vfs: (pdfFonts as any).pdfMake?.vfs || (pdfFonts as any).vfs || pdfFonts });

@Component({
  selector: 'app-historia-clinica',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, CommonModule],
  templateUrl: './historia-clinica.component.html',
  styleUrls: ['./historia-clinica.component.css']
})
export class HistoriaClinicaComponent {
  @Input() paciente: any;
  @Input() historiasClinicas: any[] = [];

  displayedColumns = ['fechaHora', 'especialidad', 'especialista','peso', 'altura', 'temperatura', 'presion', 'dinamicos','resenia'];
  dataSource = new MatTableDataSource<any>();

  ngOnChanges() {
    this.dataSource.data = this.historiasClinicas;
  }

  generarPDFCompleto() {
    if (!this.paciente) return;
    const nombreCompleto = `${this.paciente.nombre} ${this.paciente.apellido}`;
    const fechaDescarga = new Date().toLocaleString(); 

    const docDefinition = {
      content: [
        { 
          image: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAIAAADYYG7QAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAEzWlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSfvu78nIGlkPSdXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQnPz4KPHg6eG1wbWV0YSB4bWxuczp4PSdhZG9iZTpuczptZXRhLyc+CjxyZGY6UkRGIHhtbG5zOnJkZj0naHR0cDovL3d3dy53My5vcmcvMTk5OS8wMi8yMi1yZGYtc3ludGF4LW5zIyc+CgogPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9JycKICB4bWxuczpBdHRyaWI9J2h0dHA6Ly9ucy5hdHRyaWJ1dGlvbi5jb20vYWRzLzEuMC8nPgogIDxBdHRyaWI6QWRzPgogICA8cmRmOlNlcT4KICAgIDxyZGY6bGkgcmRmOnBhcnNlVHlwZT0nUmVzb3VyY2UnPgogICAgIDxBdHRyaWI6Q3JlYXRlZD4yMDI1LTEwLTE5PC9BdHRyaWI6Q3JlYXRlZD4KICAgICA8QXR0cmliOkV4dElkPjVmNDE4ODZiLTQ5ZmYtNDc1Zi1hOGNjLTJjM2E2MGQ0ZDU1MzwvQXR0cmliOkV4dElkPgogICAgIDxBdHRyaWI6RmJJZD41MjUyNjU5MTQxNzk1ODA8L0F0dHJpYjpGYklkPgogICAgIDxBdHRyaWI6VG91Y2hUeXBlPjI8L0F0dHJpYjpUb3VjaFR5cGU+CiAgICA8L3JkZjpsaT4KICAgPC9yZGY6U2VxPgogIDwvQXR0cmliOkFkcz4KIDwvcmRmOkRlc2NyaXB0aW9uPgoKIDxyZGY6RGVzY3JpcHRpb24gcmRmOmFib3V0PScnCiAgeG1sbnM6ZGM9J2h0dHA6Ly9wdXJsLm9yZy9kYy9lbGVtZW50cy8xLjEvJz4KICA8ZGM6dGl0bGU+CiAgIDxyZGY6QWx0PgogICAgPHJkZjpsaSB4bWw6bGFuZz0neC1kZWZhdWx0Jz5TaW4gdMOtdHVsbyAoNDggeCA0OCBweCkgLSAxPC9yZGY6bGk+CiAgIDwvcmRmOkFsdD4KICA8L2RjOnRpdGxlPgogPC9yZGY6RGVzY3JpcHRpb24+CgogPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9JycKICB4bWxuczpwZGY9J2h0dHA6Ly9ucy5hZG9iZS5jb20vcGRmLzEuMy8nPgogIDxwZGY6QXV0aG9yPmNoYXJsYSBkZSBlbnRyZXRpZW1wbzwvcGRmOkF1dGhvcj4KIDwvcmRmOkRlc2NyaXB0aW9uPgoKIDxyZGY6RGVzY3JpcHRpb24gcmRmOmFib3V0PScnCiAgeG1sbnM6eG1wPSdodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvJz4KICA8eG1wOkNyZWF0b3JUb29sPkNhbnZhIChSZW5kZXJlcikgZG9jPURBRzJSZDE0TWRrIHVzZXI9VUFHbnBHeTV1OXcgYnJhbmQ9QkFHbnBGVjl6dXcgdGVtcGxhdGU9PC94bXA6Q3JlYXRvclRvb2w+CiA8L3JkZjpEZXNjcmlwdGlvbj4KPC9yZGY6UkRGPgo8L3g6eG1wbWV0YT4KPD94cGFja2V0IGVuZD0ncic/PuM5hxEAAAkFSURBVHic7VlrUFTnGX7fs7vswi67rFzUZVVotMTZKuJig9dq00xicQYvKUY0Y9RO1HYax6a1nbG201g7zdTYqGC824yXWuskUK9tvYCyAsGqMUGNCCgiCgtLBIFl2fO9/XGuC2e5/Io/+v1gd893e77nvT3fAYkInqfGfdMAerb/A+qv6fvuZoy1t7cHg0HZ1RBR7h2I/yGAPMig10eZzRzHqRcZKKBgMFhQUHDo0MG6ujoiRkShYBAACEi9MIFqc3E0qSAhIiQkDM3JycnOXmgwGLQPoHlKxlheXu6WLVus1ugpU16KtljEYQhAwBhDoXGIiCiCk2CqABGA2A2ICJ2dXZ4rpQ0NjStXrly37lc6nW6ggGpra3/w8vcnpKXu2Pa+zWrheUbENA+kXgoAJEo0ehBRx3HPOvzvrvvthQtFp06ddrlcvVfRNtkVj4eAfrpquc1qKSouO3a8oNPfKW5IgCBSRQCAChCQSAQMBUYACCZT5IJ5c2bNmLL67beuXCktLLw4CEC+Fp/BYIixRd+trP75L9ZHRUUmJiaSYC1iSAgcIHKSVULYQOzJEgICUFVVTXHxlYN/3RkfH2symZqbfUTU27u1AQUCAeFLZfUDn8/34ZZdM6ZmAAIAAybwgCCuhSBAgFDTC0ySwtiNzyvmLlhSWVUTO8QOQOEiVBuQPJoYIyJ7jJWIR1IdnYiIEODJ196tJ/d0BboQwKDXr3xtaVLCSGmMAgwAYmxWACBiiLKdBwwIUZ0wxTOC5DkIQBI/Nx/cvlzhYYwQAQAnJI9LShgp48GecQdAMjnaDGlnatkaBBQ6U7YNERABMWLCM/EhMVBSgEQzkDCASABD2sEIAP1kahGMHF7hiQYEIgCOCAAIQTCvChuQ6Ota/jZgQFJoqxECwP2Gh/llZ4J8EIBqm+pJ9l+gi18WP2x6JDjbqxNnTUh2Ycgi0hc5JAYLCETDh4REYUXJcU+BkIUlqxAAEkBF7Z2K2jvCXu3+9rRklwBWMjzKxIUrg/0Dol4E84yXPAZCq6dYucRNSW011XrUh8XCyQ8p10iINFfQJJ367JX6wneGYUiMdHVCUZrNbOUZL6U95DhleUZKxnMMGabhgEI5Dt/CmgzFuNBoCzIy503OFOBe+qJkw+GNUjDjqtnLlszKFjdmqnpMyoeoFAbl1EqIE6HwW3kCCKQTYxeJgqozgA5QJ3isoJSUkquut305UTiGlDkkmA81PYkYkySYnL+JQj0dJGTKRx8Opu3URGJtUCUx7UPZzFZEJAJiAIjxtrgwgyUFHBaJ2PoOe3G6VB80Wtq3XDtXbxa6keBF52jNYQTAGBNylVhABpmHRCjDh8abo6L27Ds4c+Z0pQ5I/kBEiCCqGgIAun2tSraXajQAQEnJZxERhvi4WA212y+gyEgTEDHG3GnjVr791rbcXSdOnpEPK3sXCOoCQ9xG/NmrGY0RP17+5tQMd+3DRzzPjEajZqRpA3K5XB2dnddvVowdO+Znq5etXrUsGOhGSXQgAiCHokZTLhXS7B7qQFQOiKhHAoAbN2+1t7enpqYOgqFJ6ZMmTnRv/mB73aP677on6A16xgs3IZGWnn/VSFRiv4cU43n+y1t3Dh85npLy4rRp0zW31r51AEB9ff2GDb8pLy9va2sVvFAopcTE5AYqpa+mglSGE6iUezjkzGbzuPHj3/v9e6PHjBkcIAAIBoOVlZVPnjzmeR4IOB3X0NCwfv36yRmTlr6ZLbq1JANDLiJAAJD/z7Onz/xn06ZNDodD2IvjuLi4uJSUlHC3ROg77P1+f3NzE+OZcBlkTFGAvCIM1aVeEAEMBO3IQr4AIGOspaXF7/f3ASgsQ42NjWvWvFNe/ll3oFtJagQ846WZIgqU5Y0iD5V1OJ2q9gIaIyImpKVt3759+HCH5r7aDDHG9u7de/Xq1bVrVs2Y+hIgcuKVWJRriKg4EgKHyHGc5FcqWEJBI+ECR8Co/L+fb/zjltzc3I0b/8BxGnVCu3S0tbXl53/injh++dI3YmPtpeXXikvLX0geVVf/+JKnjBFFRBiKPKVlV28kJzkr79WcL/KYTMau7uDZ80Vf3PpqaEKsp/TqucJikzHC620+X3j53MVLRZdLLOao1+fNnpzhPnHihM/nGwRDly9f8nq9765dzQFcKi7bum23yWRa9KO5e/Yc+qryXkJ8XFcgkLdjX3S0JWvOK3kf7XtU/8SVMsbr8+3cecBms06fnL5v/2Ffsy9ppLOq+v7O3R8LREVFRi7Iem3+3MzCIs+/zp5dvGRJ7601fIiIFi/Oqam+9+mxAzG26Nq6em+TLzlphMlorKp5gIhjU0Y3NDY1NDaZIk3RFvPTp63+rkCsPYaAWlqeGk3Gsd9+oaGxua7+sdMxLHaI/c7de4HubiKIHWJPGuns9PvnZy+32uz5+QW9X4BoMFRdXV1SUrIk53W73Xbr9t2fvPPr9o6OfxzZe/joJx8fPJY63rUr789rf/m7qur7QCRceVTZDzkOP9y8sar6wbbcPaNGjdi/+y+b/rT1XlUNAERFRe7Y9v6476Rk/vCVvI/2X79+PT09vR9ARHT06N/0ev28rNkAwIjS3alRkZGO4UOHDxs6Y1pG6niXjsNJ7tTkJKckdUPSMSLG2Gzp7tRZM6dFW8wAsPiN+WXl14LBIADodBwCZM15dd+BI8eO/d3tdveoaD1NRkQ5OYtu3rxx4d+f2u1WdQgrr13U80MHqAKfQiIttHV0+Ge+PDfROeLkyVM9AGmYjDHW2vYsMyvHZrOGsifupiketXdWA1cNa2t75mv52pHo7D1QA1Ciw6HX6Z2JDkZiwkMEIPH9nHAlFEWr9IJHolk5rTpH9ibKarF4vU1O54j+ASHiokU5p06f7g7yM783Ra/npOymWlQtNNR7Sr1EqpsX9bQlz1ixp0yv1y9cmN1bEmmH/fnz5/Ly8rzeRp5ngiyUJKJUxnuZRygdCkMkIQ95goig0+msVuuKFSvmz18wIEACpkAg0NrayvM8EZMvyKL/SEJNfV8CCAEqixCFGbH0oF6vt1gs4RRjX/LjG2nP3b8WnjtA/wNcIXimlQqZjAAAAABJRU5ErkJggg==', // reemplazá con tu logo en base64
          width: 120,
          alignment: 'left',
          margin: [0, 0, 0, 10]
        },
        { text: 'Historia Clínica Completa', style: 'header' },
        { text: `Paciente: ${nombreCompleto}`, margin: [0, 0, 0, 10] },
        { text: `Fecha de emisión: ${fechaDescarga}`, margin: [0, 0, 0, 15], italics: true, fontSize: 9 },
        ...this.historiasClinicas.map((h: any) => [
          { text: `\nFecha y hora: ${h.fechaHora}`, bold: true },
          { text: `Especialidad: ${h.especialidad}` },
          { text: `Especialista: ${h.especialista || 'No asignado'}` },
          { text: `Peso: ${h.peso} kg` },
          { text: `Altura: ${h.altura} cm` },
          { text: `Temperatura: ${h.temperatura} °C` },
          { text: `Presión: ${h.presion}` },
          { text: 'Datos adicionales:', bold: true },
          ...(h.dinamicos || []).map((d: any) => ({ text: `${d.clave}: ${d.valor}` })),
          { text: `Reseña: ${h.resenia}` },
          { text: '--------------------------------------' }
        ])
      ],
      styles: { header: { fontSize: 18, bold: true, margin: [0, 0, 0, 10] } },
      defaultStyle: { fontSize: 11 }
    };

    pdfMake.createPdf(docDefinition).download(`Historia_${nombreCompleto}.pdf`);
  }


  generarPDFFiltrado(historiasFiltradas: any[]) {
    if (!this.paciente || !historiasFiltradas.length) return;

    const nombreCompleto = `${this.paciente.nombre} ${this.paciente.apellido}`;
    const fechaDescarga = new Date().toLocaleString();

    const docDefinition = {
      content: [
        { 
          image: 'data:image/png;base64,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', // reemplazá con tu logo en base64
          width: 120,
          alignment: 'left',
          margin: [0, 0, 0, 10]
        },
        {
          text: 'Historia Clínica Filtrada',
          style: 'header'
        },
        { text: `Paciente: ${nombreCompleto}`, margin: [0, 0, 0, 10] },
        { text: `Fecha de emisión: ${fechaDescarga}`, margin: [0, 0, 0, 15], italics: true, fontSize: 9 },
        ...historiasFiltradas.map((h: any) => [
          { text: `\nFecha y hora: ${h.fechaHora}`, bold: true },
          { text: `Especialidad: ${h.especialidad}` },
          { text: `Especialista: ${h.especialista || 'No asignado'}` },
          { text: `Peso: ${h.peso} kg` },
          { text: `Altura: ${h.altura} cm` },
          { text: `Temperatura: ${h.temperatura} °C` },
          { text: `Presión: ${h.presion}` },
          { text: 'Datos adicionales:', bold: true },
          ...(h.dinamicos || []).map((d: any) => ({ text: `${d.clave}: ${d.valor}` })),
          { text: `Reseña: ${h.resenia}` },
          { text: '--------------------------------------' }
        ])
      ],
      styles: {
        header: { fontSize: 18, bold: true, margin: [0, 0, 0, 10] }
      },
      defaultStyle: { fontSize: 11 }
    };

    pdfMake.createPdf(docDefinition).download(`Historia_${nombreCompleto}_filtrada.pdf`);
  }
}


