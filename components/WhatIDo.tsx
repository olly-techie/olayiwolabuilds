import { profile } from '@/lib/profile'

export default function WhatIDo() {
  return (
    <div className="what-grid">
      {profile.services.map((service) => (
        <div className="what-card" key={service.title}>
          <h3 className="what-title">{service.title}</h3>
          <p className="what-body">{service.body}</p>
        </div>
      ))}
    </div>
  )
}