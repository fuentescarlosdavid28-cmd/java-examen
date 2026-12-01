import { getAll, saveAll, nextId, onChange } from '../services/storage.js';
import { escapeHtml } from '../utils/escape.js';

class GestionAsignaturas extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <section class="view">
        <h1>Materias</h1>
        <p class="muted">Crea, edita y elimina las materias.</p>
        <div class="crud">
          <form class="form card" novalidate>
            <h2 class="form-title">Nueva materia</h2>
            <input type="hidden" name="id">
            <label>Código <input name="codigo" required></label>
            <label>Nombre <input name="nombre" required></label>
            <p class="error" role="alert" hidden></p>
            <div class="actions">
              <button type="submit" class="btn">Guardar</button>
              <button type="button" class="btn btn-secondary" data-cancel hidden>Cancelar</button>
            </div>
          </form>
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody></tbody>
            </table>
          </div>
        </div>
      </section>
    `;

    this.form = this.querySelector('form');
    this.form.addEventListener('submit', e => this.onSubmit(e));
    this.form.querySelector('[data-cancel]').addEventListener('click', () => this.resetForm());
    this.querySelector('tbody').addEventListener('click', e => this.onTableClick(e));
    this.stopWatching = onChange('asignaturas', () => this.renderTable());
    this.renderTable();
  }

  disconnectedCallback() {
    this.stopWatching?.();
  }

  renderTable() {
    const asignaturas = getAll('asignaturas');
    const tbody = this.querySelector('tbody');

    if (!asignaturas.length) {
      tbody.innerHTML = '<tr><td colspan="3">No hay materias registradas.</td></tr>';
      return;
    }

    tbody.innerHTML = asignaturas.map(materia => `
      <tr>
        <td>${escapeHtml(materia.codigo)}</td>
        <td>${escapeHtml(materia.nombre)}</td>
        <td>
          <button type="button" data-edit="${materia.id}">Editar</button>
          <button type="button" data-delete="${materia.id}">Eliminar</button>
        </td>
      </tr>
    `).join('');
  }

  onTableClick(event) {
    const idEditar = event.target.dataset.edit;
    const idEliminar = event.target.dataset.delete;

    if (idEditar) this.fillForm(Number(idEditar));
    if (idEliminar) this.deleteMateria(Number(idEliminar));
  }

  fillForm(id) {
    const materia = getAll('asignaturas').find(item => item.id === id);
    if (!materia) return;

    this.form.elements.id.value = materia.id;
    this.form.elements.codigo.value = materia.codigo;
    this.form.elements.nombre.value = materia.nombre;
    this.querySelector('.form-title').textContent = 'Editar materia';
    this.form.querySelector('[data-cancel]').hidden = false;
  }

  resetForm() {
    this.form.reset();
    this.form.elements.id.value = '';
    this.querySelector('.form-title').textContent = 'Nueva materia';
    this.form.querySelector('[data-cancel]').hidden = true;
    this.querySelector('.error').hidden = true;
  }

  onSubmit(event) {
    event.preventDefault();

    const materias = getAll('asignaturas');
    const id = Number(this.form.elements.id.value);
    const codigo = this.form.elements.codigo.value.trim();
    const nombre = this.form.elements.nombre.value.trim();
    const error = this.querySelector('.error');

    if (!codigo || !nombre) {
      error.textContent = 'Escribe el código y el nombre.';
      error.hidden = false;
      return;
    }

    const repetida = materias.some(materia =>
      materia.id !== id &&
      (materia.codigo.toLowerCase() === codigo.toLowerCase() ||
       materia.nombre.toLowerCase() === nombre.toLowerCase())
    );

    if (repetida) {
      error.textContent = 'Ya existe una materia con ese código o nombre.';
      error.hidden = false;
      return;
    }

    if (id) {
      // Editar materia existente
      const index = materias.findIndex(materia => materia.id === id);
        if (index !== -1) {
            materias[index] = { id, codigo, nombre };
        }
    } else {
      // Crear nueva materia
      materias.push({ id: nextId(materias), codigo, nombre });
    }   

    saveAll('asignaturas', materias);
    this.resetForm();
  } 



     deleteMateria(id) {
    const materias=getAll('asignaturas');
    const index = materias.findIndex(materia => materia.id === id);
    if (index !== -1) {
      materias.splice(index, 1);
      saveAll('asignaturas', materias);
    }
  }
    
          

