// Puentes comerciales: acceso del kit (QR), pedido del kit impreso y contacto con LUPE al cierre.
// No hay pasarela de pagos ni validación en servidor: la app lo dice con claridad.
import { Copy, KeyRound, Package } from 'lucide-react';
import { useState } from 'react';
import { useGame } from '../store/game';
import { Button, copyText, Eyebrow, Field, formatDate, Sheet, TextArea, TextInput, toast } from '../ui/kit';
import { addDaysISO, todayISO } from '../domain/session';

/** Canal de contacto de LUPE. Queda vacío hasta que LUPE lo defina. */
export const LUPE_CONTACT = '';

export function KitSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const kit = useGame(g => g.kit);
  const setKit = useGame(g => g.setKit);
  const [code, setCode] = useState('');
  const valid = /^[A-Z0-9-]{6,}$/.test(code.trim().toUpperCase());
  const activate = () => {
    if (!valid) return;
    const from = todayISO();
    setKit({ code: code.trim().toUpperCase(), activatedAt: from, until: addDaysISO(from, 91) });
    toast('Código del kit registrado en este dispositivo.', 'ok');
    setCode('');
  };
  return (
    <Sheet open={open} onClose={onClose} title={<span className="flex items-center gap-2"><KeyRound size={22} /> ¿Compraste el kit?</span>} subtitle="El kit impreso trae un QR con 3 meses de app sin costo, para jugar a distancia, medir los tiempos y guardar las fichas.">
      <div className="space-y-4">
        {kit ? (
          <div className="rounded-2xl border border-[#24493F] bg-[#13261F] p-4">
            <div className="font-semibold">Código {kit.code}</div>
            <div className="mt-1 text-[14.5px] text-mute-1">Registrado el {formatDate(kit.activatedAt)}. Los 3 meses corren hasta el {formatDate(kit.until)}.</div>
            <Button className="mt-3" size="sm" variant="ghost" onClick={() => setKit(null)}>Quitar el código</Button>
          </div>
        ) : (
          <>
            <Field label="Código del QR" hint="Está en la tapa interior de la caja.">
              <TextInput value={code} onChange={v => setCode(v.toUpperCase())} placeholder="TANDEM-0000" autoCapitalize="characters" autoComplete="off" />
            </Field>
            <Button variant="primary" block size="lg" disabled={!valid} onClick={activate}>Registrar el código</Button>
          </>
        )}
        <p className="rounded-2xl bg-carbon-50 p-3 text-[13.5px] text-mute-2">Versión de prueba: el código se guarda en este navegador y todavía no se verifica contra un sistema. La app se puede usar completa mientras dure el piloto.</p>
      </div>
    </Sheet>
  );
}

export function ContactComposer({ intro, defaultMessage, subject }: { intro?: string; defaultMessage: string; subject: string }) {
  const [form, setForm] = useState({ name: '', org: '', contact: '', message: defaultMessage });
  const text = `${subject}\n\n${form.message}\n\n${[form.name && 'Nombre: ' + form.name, form.org && 'Organización: ' + form.org, form.contact && 'Contacto: ' + form.contact].filter(Boolean).join('\n')}`;
  const copy = async () => {
    const ok = await copyText(text);
    toast(ok ? 'Mensaje copiado. Pegalo en un correo o en WhatsApp.' : 'No se pudo copiar: seleccioná el texto y copialo a mano.', ok ? 'ok' : 'warn');
  };
  return (
    <div className="space-y-3">
      {intro && <p className="text-[14.5px] text-mute-1">{intro}</p>}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <TextInput value={form.name} onChange={v => setForm({ ...form, name: v })} placeholder="Nombre" aria-label="Nombre" />
        <TextInput value={form.org} onChange={v => setForm({ ...form, org: v })} placeholder="Empresa o consultora" aria-label="Empresa o consultora" />
        <TextInput value={form.contact} onChange={v => setForm({ ...form, contact: v })} placeholder="Correo o WhatsApp" aria-label="Correo o WhatsApp" />
      </div>
      <TextArea value={form.message} onChange={v => setForm({ ...form, message: v })} rows={5} aria-label="Mensaje" />
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="primary" icon={<Copy size={17} />} onClick={copy}>Copiar el mensaje</Button>
        <span className="text-[13.5px] text-mute-2">{LUPE_CONTACT ? `Envialo a ${LUPE_CONTACT}.` : 'Mandalo a tu contacto de LUPE por correo o WhatsApp.'}</span>
      </div>
    </div>
  );
}

export function OrderKitSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title={<span className="flex items-center gap-2"><Package size={22} /> El kit impreso</span>} subtitle="La misma partida, en la mesa: 73 cartas, tablero plegable, tacos de fichas, manual y un QR con 3 meses de app." wide>
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[['73 cartas', '8 guías, 3 de objetivo, 36 de expectativas, 16 de funciones y 10 no negociables.'], ['Tablero y fichas', 'Un tablero plegable que no se escribe y dos tacos: fichas de juego e individuales.'], ['Manual y QR', 'Reglas, tiempos y ejemplos. El QR da 3 meses de app sin costo.']].map(([t, d]) => (
            <div key={t} className="rounded-2xl bg-carbon-50 p-4"><div className="h-display text-[17px] font-bold">{t}</div><div className="mt-1 text-[14px] text-mute-1">{d}</div></div>
          ))}
        </div>
        <div>
          <Eyebrow className="mb-2">Pedido</Eyebrow>
          <ContactComposer subject="Pedido del kit impreso de Tándem" defaultMessage="Hola, LUPE. Quiero el kit impreso de Tándem para jugar en la mesa con mi equipo. ¿Me pasan precio y plazo de entrega?" />
        </div>
        <p className="text-[13px] text-mute-2">Todavía no hay compra en línea: el pedido se coordina directamente con LUPE.</p>
      </div>
    </Sheet>
  );
}
