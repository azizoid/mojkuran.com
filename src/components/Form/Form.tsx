'use client'

import { useParams } from 'next/navigation'
import { type ChangeEvent, type SyntheticEvent, useState } from 'react'

import { soorahList } from '@/assets/soorah-list-object'
import { type FormProps, getView } from '@/utility/getView'
import { useSearchQuery } from '@/utility/useSearchQuery'

export const Form = () => {
  const params = useParams()
  const query = useSearchQuery()
  const [draft, setDraft] = useState<FormProps | null>(null)
  const state =
    draft ??
    getView({
      s: Number(params.soorah) || null,
      a: Number(params.ayah) || null,
      q: query,
    })

  const onHandleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target

    switch (name) {
      case 'soorah':
        setDraft({
          ...state,
          s: Number(value),
          a: null,
          q: null,
          view: name,
        })
        break
      case 'ayah':
        setDraft({
          ...state,
          s: Number(state.s),
          a: Number(value),
          q: null,
          view: name,
        })
        break
      case 'search':
        setDraft({
          ...state,
          s: null,
          a: null,
          q: value,
          view: name,
        })
        break
    }
  }

  const onSubmit = (event: SyntheticEvent) => {
    event.preventDefault()

    const submitValue = getView(state)

    switch (submitValue.view) {
      case 'search':
        window.location.assign(`/search/${encodeURIComponent(submitValue.q)}`)
        break
      case 'soorah':
        window.location.assign(`/${submitValue.s}`)
        break
      case 'ayah':
        window.location.assign(`/${submitValue.s}/${submitValue.a}`)
        break
      default:
        window.location.assign('/')
    }
  }

  return (
    <form
      id="search"
      className="space-y-2 mb-6 alert alert-gray"
      acceptCharset="UTF-8"
      onSubmit={onSubmit}
    >
      <div className="form-row">
        <select
          className="form-control col-span-7 focus:outline-none focus:bg-white focus:border-gray-500 active:outline-none active:border-gray-500"
          name="soorah"
          value={state?.s ?? 0}
          onChange={onHandleChange}
        >
          <option value="0">Izaberi Suru:</option>
          {soorahList.map(({ id, title }) => (
            <option value={id} key={id}>
              {`${id}. Sura ${title}`}
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Ajet"
          className="form-control col-span-2"
          name="ayah"
          size={3}
          maxLength={3}
          min={0}
          max={286}
          value={state?.a || ''}
          onChange={onHandleChange}
        />

        <div className="col-span-3 text-center ">
          <small>Besim&nbsp;Korkut</small>
        </div>
      </div>

      <div className="form-row">
        <input
          type="text"
          placeholder="Pretraživač"
          className="form-control col-span-7"
          name="search"
          value={state?.q || ''}
          onChange={onHandleChange}
        />

        <button className="btn btn-success col-span-5" type="submit">
          Pretraži
        </button>
      </div>
    </form>
  )
}
