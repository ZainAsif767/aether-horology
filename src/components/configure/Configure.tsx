'use client';

import { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowUpRight, Download, MoveHorizontal, X } from 'lucide-react';
import { brand, certificate, configure, finishes, hero, straps } from '@/content';
import { ChapterLabel, Rule } from '@/components/system';
import Watch from '@/components/watch/Watch';
import { drawProof, downloadProof, issue, parseRecord, readRecord, rows, type RecordOfIssue } from './certificate';
import styles from './Configure.module.css';

type BankProps = {
  name: 'finish' | 'strap';
  selected: number;
  choose: (index: number) => void;
};

function Bank({ name, selected, choose }: BankProps) {
  const options = name === 'finish' ? finishes : straps;
  return (
    <fieldset className={styles.bank}>
      <legend className="sr-only">{configure[name]}</legend>
      <div className={styles.choice} aria-hidden="true">
        {options.map((option, index) => (
          <div key={option} data-selected={index === selected}>
            <span className="micro">{configure[name]}</span>
            <strong>{option}</strong>
          </div>
        ))}
      </div>
      <div className={styles.swatches} data-kind={name}>
        {options.map((option, index) => (
          <label key={option} title={option}>
            <input
              name={name}
              type="radio"
              value={index}
              checked={index === selected}
              onChange={() => choose(index)}
            />
            <span className={styles.surface} aria-hidden="true" />
            <span className={styles.optionName}>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function subscribe(notify: () => void) {
  window.addEventListener('storage', notify);
  return () => window.removeEventListener('storage', notify);
}

export default function Configure() {
  const stored = useSyncExternalStore(subscribe, readRecord, () => null);
  const initial = useMemo(() => parseRecord(stored), [stored]);
  const [selectedFinish, setFinish] = useState<number>();
  const [selectedStrap, setStrap] = useState<number>();
  const finish = selectedFinish ?? initial?.finish ?? 0;
  const strap = selectedStrap ?? initial?.strap ?? 0;
  const [record, setRecord] = useState<RecordOfIssue>();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const proof = useRef<HTMLCanvasElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);

  function reserve() {
    const result = issue(finish, strap, record ?? initial);
    setRecord(result.record);
    setSaved(result.saved);
    setError(false);
    const original = document.createElement('canvas');
    original.width = 2400;
    original.height = 1500;
    drawProof(original, result.record);
    proof.current = original;
    dialog.current?.showModal();

    // Downsample once for the preview to preserve the fine type on small screens.
    const canvas = preview.current!;
    canvas.width = Math.min(original.width, Math.round(canvas.clientWidth * devicePixelRatio));
    canvas.height = Math.round(canvas.width * original.height / original.width);
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(original, 0, 0, canvas.width, canvas.height);
  }

  async function download() {
    if (!record || !proof.current) return;
    try {
      await downloadProof(proof.current, record.id);
      setError(false);
    } catch {
      setError(true);
    }
  }

  return (
    <section id="configure" className={styles.chapter} aria-labelledby="config-title">
      <div className={styles.bench}>
        <div className={styles.heading}>
          <ChapterLabel>04 / {configure.kicker}</ChapterLabel>
          <h2 id="config-title">{configure.title}</h2>
          <p>{configure.intro}</p>
        </div>
        <div className={styles.stage}>
          <Watch mode="configure" finish={finish} strap={strap}
            label={`${configure.watchLabel} ${finishes[finish]}, ${straps[strap]}`} />
          <span className={`micro ${styles.hint}`} aria-hidden="true">
            <MoveHorizontal size={22} strokeWidth={1.35} /> {hero.drag}
          </span>
        </div>
        <div className={styles.controls}>
          <Rule />
          <Bank name="finish" selected={finish} choose={setFinish} />
          <Rule />
          <Bank name="strap" selected={strap} choose={setStrap} />
          <Rule />
          <div className={styles.reserve}>
            <button id="reserve-button" type="button" className="action" aria-haspopup="dialog" onClick={reserve}>
              {configure.reserve} <ArrowUpRight aria-hidden="true" />
            </button>
            <p>{configure.note}</p>
          </div>
        </div>
      </div>
      <dialog
        id="certificate"
        className={styles.certificate}
        ref={dialog}
        aria-labelledby="certificate-title"
        aria-describedby="saved"
        onClose={() => { proof.current = null; }}
        onClick={event => {
          if (event.target !== event.currentTarget) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (event.clientX < bounds.left || event.clientX > bounds.right ||
              event.clientY < bounds.top || event.clientY > bounds.bottom) event.currentTarget.close();
        }}
      >
        <div className={styles.dialogHead}>
          <h2 id="certificate-title">{certificate.title}</h2>
          <button type="button" className="tool" aria-label={certificate.close} onClick={() => dialog.current?.close()}>
            <X aria-hidden="true" />
          </button>
        </div>
        <canvas ref={preview} width={2400} height={1500} aria-hidden="true" />
        {record && (
          <dl className={styles.details}>
            <div><dt>{certificate.model}</dt><dd>{brand.model}</dd></div>
            {rows(record).map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
            <div><dt>{certificate.serial}</dt><dd id="serial">{record.id}</dd></div>
          </dl>
        )}
        <div className={styles.dialogFoot}>
          <p id="saved">{saved ? certificate.saved : certificate.unavailable}</p>
          <button type="button" id="download-cert" className="action" onClick={download}>
            {certificate.download} <Download aria-hidden="true" />
          </button>
          {error && <p role="alert">{certificate.error}</p>}
        </div>
      </dialog>
    </section>
  );
}
