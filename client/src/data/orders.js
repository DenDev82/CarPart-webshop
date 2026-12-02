// Order statuses as shown on the site, and the date format.
export const STATUS = {
  nova: 'Nova', potvrdjena: 'Potvrđena', poslana: 'Poslana', zavrsena: 'Završena', otkazana: 'Otkazana',
};
export const dateText = d => new Date(d).toLocaleDateString('bs-BA', { day: 'numeric', month: 'numeric', year: 'numeric' });
