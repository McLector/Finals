// src/components/ContactFormModal.jsx
import React, { useEffect, useState } from "react";
import { Modal, Button, Form, Row, Col } from "react-bootstrap";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  department: "",
  notes: "",
};

function isValidPhone(phone) {
  const digitsOnly = phone.replace(/\D/g, "");
  // require between 10 and 15 digits
  return digitsOnly.length >= 10 && digitsOnly.length <= 15;
}

export default function ContactFormModal({
  show,
  mode,
  initial,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initial && mode === "edit") {
      setForm({
        name: initial.name || "",
        email: initial.email || "",
        phone: initial.phone || "",
        department: initial.department || "",
        notes: initial.notes || "",
      });
    } else {
      setForm(emptyForm);
    }
    setErrors({});
  }, [initial, mode, show]);

  function handleChange(field) {
    return (e) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };
  }

  function handleSubmit(e) {
    e.preventDefault();

    const newErrors = {};

    // Name required
    if (!form.name.trim()) {
      newErrors.name = "Name is required.";
    }

    // Email format (optional but must be valid if filled)
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) {
      newErrors.email = "Please enter a valid email address.";
    }

    // Phone REQUIRED + format
    if (!form.phone.trim()) {
      newErrors.phone = "Phone number is required.";
    } else if (!isValidPhone(form.phone)) {
      newErrors.phone =
        "Please enter a valid phone number (10–15 digits; +, spaces, () and - are allowed).";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onSave(form);
  }

  const title = mode === "edit" ? "Edit contact" : "New contact";

  return (
    <Modal show={show} onHide={onClose} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>{title}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Row className="mb-3">
            <Form.Group as={Col}>
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                value={form.name}
                onChange={handleChange("name")}
                isInvalid={!!errors.name}
                placeholder="Full name"
              />
              <Form.Control.Feedback type="invalid">
                {errors.name}
              </Form.Control.Feedback>
            </Form.Group>
          </Row>

          <Row className="mb-3">
            <Form.Group as={Col}>
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={form.email}
                onChange={handleChange("email")}
                isInvalid={!!errors.email}
                placeholder="name@example.com"
              />
              <Form.Control.Feedback type="invalid">
                {errors.email}
              </Form.Control.Feedback>
            </Form.Group>
          </Row>

          <Row className="mb-3">
            <Form.Group as={Col}>
              <Form.Label>Phone</Form.Label>
              <Form.Control
                type="text"
                value={form.phone}
                onChange={handleChange("phone")}
                isInvalid={!!errors.phone}
                placeholder="+63 900 000 0000"
              />
              <Form.Control.Feedback type="invalid">
                {errors.phone}
              </Form.Control.Feedback>
            </Form.Group>
          </Row>

          <Row className="mb-3">
            <Form.Group as={Col}>
              <Form.Label>Department / Tag</Form.Label>
              <Form.Control
                type="text"
                value={form.department}
                onChange={handleChange("department")}
                placeholder="e.g. Marketing"
              />
            </Form.Group>
          </Row>

          <Row>
            <Form.Group as={Col}>
              <Form.Label>Notes</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={form.notes}
                onChange={handleChange("notes")}
                placeholder="Extra info about this contact"
              />
            </Form.Group>
          </Row>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Save
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
