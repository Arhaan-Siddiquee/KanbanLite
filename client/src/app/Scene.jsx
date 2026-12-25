import React from 'react'

export const atmospheres = ['Moonlight', 'Day', 'Amber', 'Dusk']

export function savedAtmosphere(name) {
 return atmospheres.includes(name) ? name : 'Moonlight'
}

export default function Scene() {
 return (
  <div className="cloudscape" aria-hidden="true">
   <div className="cloudbank"/>
   <div className="skylight"/>
   <div className="starlight"/>
  </div>
 )
}
