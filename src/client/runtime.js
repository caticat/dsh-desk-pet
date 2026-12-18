// DSH injects its React instance into the client factory.
export const React = dshRequire('react')
export const h = React.createElement
export const services = { sessions: null, workspace: null, petNode: null }
