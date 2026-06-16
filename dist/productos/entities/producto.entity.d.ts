export declare enum AlertaFrecuencia {
    UNICA = "UNICA",
    DIARIA = "DIARIA"
}
export declare class Producto {
    id: number;
    nombre: string;
    imagen_url: string;
    alertaDiasPrevios: number;
    alertaFrecuencia: AlertaFrecuencia;
    alertaAlVencer: boolean;
}
