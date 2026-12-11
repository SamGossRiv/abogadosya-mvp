import random
from datetime import datetime
from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Session

# Importa tus objetos existentes desde main.py
from main import Base, UsuarioDB, get_db, get_sesion_actual


# ==========================================
# 1. MODELOS SQLALCHEMY (Nuevas tablas)
# ==========================================

class DatosBancariosDB(Base):
    __tablename__ = "datos_bancarios"

    id = Column(Integer, primary_key=True, index=True)
    abogado_id = Column(Integer, ForeignKey(UsuarioDB.id), unique=True, nullable=False)
    banco = Column(String, nullable=False)
    numero_cuenta = Column(String, nullable=False)
    tipo_cuenta = Column(String, default="Caja de Ahorro")
    titular = Column(String, nullable=False)
    especialidad = Column(String, default="Derecho Civil y Familiar")
    tarifa_consulta = Column(Float, default=150.0)


class CuentaFondosDB(Base):
    __tablename__ = "cuentas_fondos"

    id = Column(Integer, primary_key=True, index=True)
    numero_cuenta_fondos = Column(String, unique=True, index=True, nullable=False)
    cliente_id = Column(Integer, ForeignKey(UsuarioDB.id), nullable=False)
    abogado_id = Column(Integer, ForeignKey(UsuarioDB.id), nullable=False)
    descripcion = Column(String, default="Servicio legal")
    monto_retenido = Column(Float, default=0.0)
    monto_liberado = Column(Float, default=0.0)
    estado = Column(String, default="PENDIENTE")  # PENDIENTE | RETENIDO | LIBERADO | EN_DISPUTA
    actualizado_en = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class FeedbackDB(Base):
    __tablename__ = "feedback"

    id = Column(Integer, primary_key=True, index=True)
    usuario_username = Column(String, default="anonimo")
    calificacion = Column(Integer, nullable=False)
    comentario = Column(String, nullable=False)
    pantalla = Column(String, default="general")
    creado_en = Column(DateTime, default=datetime.utcnow)


# ==========================================
# 2. SCHEMAS PYDANTIC
# ==========================================

class DatosBancariosCreate(BaseModel):
    banco: str
    numero_cuenta: str
    tipo_cuenta: str = "Caja de Ahorro"
    titular: str
    especialidad: str = "Derecho Civil y Familiar"
    tarifa_consulta: float = 150.0


class DatosBancariosUpdate(BaseModel):
    banco: Optional[str] = None
    numero_cuenta: Optional[str] = None
    tipo_cuenta: Optional[str] = None
    titular: Optional[str] = None
    especialidad: Optional[str] = None
    tarifa_consulta: Optional[float] = None


class CuentaFondosCreate(BaseModel):
    abogado_id: int
    descripcion: str = "Asesoría y gestión legal"
    monto_inicial: float = Field(default=0.0, ge=0)


class CuentaFondosUpdate(BaseModel):
    accion: Optional[Literal["depositar", "liberar", "disputa"]] = None
    monto: Optional[float] = Field(default=None, gt=0)
    monto_retenido: Optional[float] = Field(default=None, ge=0)


class FeedbackCreate(BaseModel):
    usuario_username: Optional[str] = "anonimo"
    calificacion: int = Field(..., ge=1, le=5)
    comentario: str = Field(..., min_length=2)
    pantalla: Optional[str] = "general"


# ==========================================
# 3. HELPERS Y SEED INICIAL
# ==========================================

def resolver_usuario(actual, db: Session) -> UsuarioDB:
    if isinstance(actual, tuple):
        return actual[1]
    if isinstance(actual, UsuarioDB):
        return actual
    user = db.query(UsuarioDB).filter(UsuarioDB.id == actual.usuario_id).first()
    if not user:
        raise HTTPException(status_code=401, detail="Usuario de sesión no encontrado")
    return user

def generar_numero_cuenta_unico(db: Session) -> str:
    while True:
        numero = f"AY-{random.randint(100000, 999999)}"
        existe = db.query(CuentaFondosDB).filter(CuentaFondosDB.numero_cuenta_fondos == numero).first()
        if not existe:
            return numero


def cargar_datos_escrow_prueba(db: Session):
    abogado = db.query(UsuarioDB).filter(UsuarioDB.username == "CMENDEZ").first()
    if abogado:
        if abogado.rol != "abogado":
            abogado.rol = "abogado"
            db.commit()
        existe_banco = db.query(DatosBancariosDB).filter(DatosBancariosDB.abogado_id == abogado.id).first()
        if not existe_banco:
            db.add(DatosBancariosDB(
                abogado_id=abogado.id,
                banco="Banco Unión",
                numero_cuenta="1000004589213",
                tipo_cuenta="Caja de Ahorro",
                titular="Carlos Méndez",
                especialidad="Derecho Civil y Contratos",
                tarifa_consulta=150.0,
            ))
            db.commit()


# ==========================================
# 4. ENDPOINTS (6 de Escrow + 2 de Rúbrica)
# ==========================================

router = APIRouter(prefix="/api", tags=["Escrow y Métricas MVP"])


# 1) Crear datos bancarios (solo abogado)
@router.post("/abogados/datos-bancarios", status_code=status.HTTP_201_CREATED)
def crear_datos_bancarios(
    payload: DatosBancariosCreate,
    actual=Depends(get_sesion_actual),
    db: Session = Depends(get_db),
):
    usuario = resolver_usuario(actual, db)
    if usuario.rol != "abogado":
        raise HTTPException(status_code=403, detail="Solo los abogados pueden registrar datos bancarios")

    existente = db.query(DatosBancariosDB).filter(DatosBancariosDB.abogado_id == usuario.id).first()
    if existente:
        raise HTTPException(status_code=409, detail="Ya existen datos bancarios registrados; usa PATCH para actualizar")

    nuevo = DatosBancariosDB(abogado_id=usuario.id, **payload.model_dump())
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return {"mensaje": "Datos bancarios registrados", "datos_bancarios": nuevo}


# 2) Actualizar datos bancarios (solo abogado)
@router.patch("/abogados/datos-bancarios")
@router.put("/abogados/datos-bancarios")
def actualizar_datos_bancarios(
    payload: DatosBancariosUpdate,
    actual=Depends(get_sesion_actual),
    db: Session = Depends(get_db),
):
    usuario = resolver_usuario(actual, db)
    if usuario.rol != "abogado":
        raise HTTPException(status_code=403, detail="Solo los abogados pueden actualizar datos bancarios")

    registro = db.query(DatosBancariosDB).filter(DatosBancariosDB.abogado_id == usuario.id).first()
    if not registro:
        raise HTTPException(status_code=404, detail="No tienes datos bancarios registrados aún")

    for campo, valor in payload.model_dump(exclude_unset=True).items():
        setattr(registro, campo, valor)

    db.commit()
    db.refresh(registro)
    return {"mensaje": "Datos bancarios actualizados", "datos_bancarios": registro}


# 3) Obtener todos los datos bancarios de abogados (para el cliente)
@router.get("/abogados/datos-bancarios")
def listar_datos_bancarios_abogados(
    actual=Depends(get_sesion_actual),
    db: Session = Depends(get_db),
):
    resolver_usuario(actual, db)
    registros = db.query(DatosBancariosDB).all()
    resultado = []
    for r in registros:
        abogado = db.query(UsuarioDB).filter(UsuarioDB.id == r.abogado_id).first()
        resultado.append({
            "id": r.id,
            "abogado_id": r.abogado_id,
            "abogado_username": abogado.username if abogado else "desconocido",
            "banco": r.banco,
            "numero_cuenta": r.numero_cuenta,
            "tipo_cuenta": r.tipo_cuenta,
            "titular": r.titular,
            "especialidad": r.especialidad,
            "tarifa_consulta": r.tarifa_consulta,
        })
    return resultado


# 4) Crear cuenta de fondos asociada a un abogado (para el cliente)
@router.post("/cuentas-fondos", status_code=status.HTTP_201_CREATED)
def crear_cuenta_fondos(
    payload: CuentaFondosCreate,
    actual=Depends(get_sesion_actual),
    db: Session = Depends(get_db),
):
    usuario = resolver_usuario(actual, db)
    if usuario.rol != "cliente":
        raise HTTPException(status_code=403, detail="Solo los clientes pueden crear cuentas de fondos")

    abogado = db.query(UsuarioDB).filter(UsuarioDB.id == payload.abogado_id).first()
    if not abogado or abogado.rol != "abogado":
        raise HTTPException(status_code=404, detail="El abogado seleccionado no existe")

    estado_inicial = "RETENIDO" if payload.monto_inicial > 0 else "PENDIENTE"
    cuenta = CuentaFondosDB(
        numero_cuenta_fondos=generar_numero_cuenta_unico(db),
        cliente_id=usuario.id,
        abogado_id=abogado.id,
        descripcion=payload.descripcion,
        monto_retenido=payload.monto_inicial,
        monto_liberado=0.0,
        estado=estado_inicial,
    )
    db.add(cuenta)
    db.commit()
    db.refresh(cuenta)
    return {"mensaje": "Cuenta de fondos creada", "cuenta_fondos": cuenta}


# 5) Actualizar cantidad retenida (depositar / liberar / disputa)
@router.patch("/cuentas-fondos/{cuenta_id}")
@router.put("/cuentas-fondos/{cuenta_id}")
def actualizar_cuenta_fondos(
    cuenta_id: int,
    payload: CuentaFondosUpdate,
    actual=Depends(get_sesion_actual),
    db: Session = Depends(get_db),
):
    usuario = resolver_usuario(actual, db)
    cuenta = db.query(CuentaFondosDB).filter(CuentaFondosDB.id == cuenta_id).first()
    if not cuenta:
        raise HTTPException(status_code=404, detail="Cuenta de fondos no encontrada")

    if cuenta.cliente_id != usuario.id:
        raise HTTPException(status_code=403, detail="Solo el cliente titular puede modificar los fondos")

    if payload.accion == "depositar":
        if not payload.monto:
            raise HTTPException(status_code=400, detail="Debes enviar un monto mayor a 0 para depositar")
        cuenta.monto_retenido += payload.monto
        cuenta.estado = "RETENIDO"

    elif payload.accion == "liberar":
        if cuenta.monto_retenido <= 0:
            raise HTTPException(status_code=400, detail="No hay fondos retenidos para liberar")
        cuenta.monto_liberado += cuenta.monto_retenido
        cuenta.monto_retenido = 0.0
        cuenta.estado = "LIBERADO"

    elif payload.accion == "disputa":
        cuenta.estado = "EN_DISPUTA"

    elif payload.monto_retenido is not None:
        if payload.monto_retenido == 0 and cuenta.monto_retenido > 0:
            cuenta.monto_liberado += cuenta.monto_retenido
            cuenta.monto_retenido = 0.0
            cuenta.estado = "LIBERADO"
        else:
            cuenta.monto_retenido = payload.monto_retenido
            cuenta.estado = "RETENIDO" if payload.monto_retenido > 0 else "PENDIENTE"
    else:
        raise HTTPException(status_code=400, detail="Envía 'accion' (depositar/liberar/disputa) o 'monto_retenido'")

    db.commit()
    db.refresh(cuenta)
    return {"mensaje": f"Cuenta actualizada ({cuenta.estado})", "cuenta_fondos": cuenta}


# 6) Obtener cuentas de fondos (para el abogado y cliente autenticado)
@router.get("/cuentas-fondos")
def obtener_cuentas_fondos(
    actual=Depends(get_sesion_actual),
    db: Session = Depends(get_db),
):
    usuario = resolver_usuario(actual, db)
    if usuario.rol == "abogado":
        cuentas = db.query(CuentaFondosDB).filter(CuentaFondosDB.abogado_id == usuario.id).all()
    else:
        cuentas = db.query(CuentaFondosDB).filter(CuentaFondosDB.cliente_id == usuario.id).all()
    return cuentas


# 7) Captura de feedback real (Rúbrica: 10 pts)
@router.post("/feedback", status_code=status.HTTP_201_CREATED)
def enviar_feedback(payload: FeedbackCreate, db: Session = Depends(get_db)):
    item = FeedbackDB(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return {"mensaje": "¡Gracias por tu feedback!", "id": item.id}


# 8) Métricas en vivo para la demo (Rúbrica: señales medibles)
@router.get("/metrics")
def obtener_metricas(db: Session = Depends(get_db)):
    usuarios = db.query(UsuarioDB).all()
    cuentas = db.query(CuentaFondosDB).all()
    feedbacks = db.query(FeedbackDB).all()

    promedio = round(sum(f.calificacion for f in feedbacks) / len(feedbacks), 2) if feedbacks else 0.0
    return {
        "total_usuarios": len(usuarios),
        "total_clientes": sum(1 for u in usuarios if u.rol == "cliente"),
        "total_abogados": sum(1 for u in usuarios if u.rol == "abogado"),
        "cuentas_fondos_creadas": len(cuentas),
        "monto_total_retenido": sum(c.monto_retenido for c in cuentas),
        "monto_total_liberado": sum(c.monto_liberado for c in cuentas),
        "total_feedback": len(feedbacks),
        "promedio_calificacion": promedio,
    }