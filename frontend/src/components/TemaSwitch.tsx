/*
 * From Uiverse.io by Galahhad - https://uiverse.io/Galahhad/silent-robin-40
 * MIT License, Copyright (c) Galahhad (Galahad)
 *
 * Adaptado: vira o switch de tema do Kairos (marcado = escuro). Classes genéricas
 * do original ganharam o prefixo bb8-toggle__ pra não colidir com o resto do app.
 */
import { useState } from 'react'
import './TemaSwitch.css'

type Tema = 'dark' | 'light'

export default function TemaSwitch() {
  const [tema, setTema] = useState<Tema>(() => (document.documentElement.dataset.theme as Tema) || 'dark')

  const trocar = (escuro: boolean) => {
    const novo: Tema = escuro ? 'dark' : 'light'
    document.documentElement.dataset.theme = novo
    localStorage.setItem('kairos_tema', novo)
    setTema(novo)
  }

  return (
    <label className="bb8-toggle" aria-label="Modo escuro">
      <input className="bb8-toggle__checkbox" type="checkbox" checked={tema === 'dark'} onChange={(e) => trocar(e.target.checked)} />
      <div className="bb8-toggle__container">
        <div className="bb8-toggle__scenery">
          <div className="bb8-toggle__star" />
          <div className="bb8-toggle__star" />
          <div className="bb8-toggle__star" />
          <div className="bb8-toggle__star" />
          <div className="bb8-toggle__star" />
          <div className="bb8-toggle__star" />
          <div className="bb8-toggle__star" />
          <div className="bb8-toggle__tatto-1" />
          <div className="bb8-toggle__tatto-2" />
          <div className="bb8-toggle__gomrassen" />
          <div className="bb8-toggle__hermes" />
          <div className="bb8-toggle__chenini" />
          <div className="bb8-toggle__cloud" />
          <div className="bb8-toggle__cloud" />
          <div className="bb8-toggle__cloud" />
        </div>
        <div className="bb8">
          <div className="bb8__head-container">
            <div className="bb8__antenna" />
            <div className="bb8__antenna" />
            <div className="bb8__head" />
          </div>
          <div className="bb8__body" />
        </div>
        <div className="bb8-toggle__hidden">
          <div className="bb8__shadow" />
        </div>
      </div>
    </label>
  )
}
