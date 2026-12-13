import { useTown, change, go, ring, toast } from '../store'
import { add } from '../domain'
import Pixel from '../Pixel'
import Pet from '../Pet'
import { outfits } from '../screens/World'
import { t } from '../words'
import type { GameProps } from './Arcade'
export function PetPlay({ i, s, set, finish }: GameProps) {
  const { p, d } = useTown()
  const { soaped = false, popped = [], wear = p.wear } = s
  if (i === 10)
    return (
      <>
        <div className="bath">
          <Pet size={165} species={p.species} action={soaped ? 'bath' : 'idle'} />
          {soaped &&
            [0, 1, 2, 3, 4, 5].map(
              (k) =>
                !popped.includes(k) && (
                  <button
                    key={k}
                    aria-label={t('Sud ') + k}
                    onClick={() => {
                      ring()
                      set({ ...s, popped: [...popped, k] })
                    }}
                    style={{
                      left: [21, 42, 63, 27, 47, 68][k] + '%',
                      top: [33, 54, 22, 69, 15, 62][k] + '%',
                    }}
                  />
                ),
            )}
        </div>
        <button
          className="btn primary"
          disabled={soaped && popped.length < 6}
          onClick={() =>
            soaped
              ? finish(
                  20,
                  'Squeaky clean!',
                  (x) => {
                    x.pets[x.active].hygiene = 100
                  },
                  2,
                )
              : set({ soaped: true })
          }
        >
          {!soaped
            ? t('Add soap')
            : popped.length < 6
              ? t('Pop the suds · ') + popped.length + '/6'
              : t('Rinse')}
        </button>
      </>
    )
  return (
    <>
      <div className="stack center card">
        <Pet species={p.species} accessory={wear} size={160} />
        <div className="row wrap center">
          {outfits.map((k) => (
            <button
              className={'chip ' + (wear === k ? 'selected' : '')}
              key={k}
              onClick={() => set({ wear: k })}
            >
              {k === 'none' ? t('None') : <Pixel name={k} />}
              {k !== 'none' && !d.inventory[k] ? t('Preview') : ''}
            </button>
          ))}
        </div>
      </div>
      {wear !== 'none' && !d.inventory[wear] ? (
        <button className="btn" onClick={() => go('shop')}>
          {t('Find in shop')}
        </button>
      ) : (
        <button
          className="btn primary"
          disabled={wear === 'none' && !d.outfits.length}
          onClick={() =>
            finish(
              10,
              'Look saved!',
              (x) => {
                x.pets[x.active].wear = wear
                if (!x.outfits.includes(wear)) x.outfits.push(wear)
              },
              1,
            )
          }
        >
          {t('Save outfit')}
        </button>
      )}
      {d.outfits.length > 0 && (
        <div className="row wrap">
          {t('Saved looks')}{' '}
          {d.outfits.map((k) => (
            <button className="chip" key={k} onClick={() => set({ wear: k })}>
              {t(k)}
            </button>
          ))}
        </div>
      )}
    </>
  )
}
