const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const DB_FILE = path.join(__dirname, 'db.json');

app.use(cors());
app.use(express.json());

// Helper to read database
function readDB() {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading DB file:', error);
    return { leads: [] };
  }
}

// Helper to write database
function writeDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error('Error writing DB file:', error);
  }
}

// Introduce artificial network latency to showcase loading spinners
app.use((req, res, next) => {
  setTimeout(next, 400); // 400ms delay
});

// GET /api/leads - supports pagination, search, and filtering
app.get('/api/leads', (req, res) => {
  try {
    const db = readDB();
    let leads = db.leads || [];

    const { search, status, assignedEmployee, startDate, endDate, page, limit } = req.query;

    // 1. Search filter: Name, Email, Mobile
    if (search) {
      const q = search.toLowerCase().trim();
      leads = leads.filter(lead => 
        (lead.name && lead.name.toLowerCase().includes(q)) ||
        (lead.email && lead.email.toLowerCase().includes(q)) ||
        (lead.mobile && lead.mobile.includes(q))
      );
    }

    // 2. Status filter
    if (status && status !== 'all') {
      leads = leads.filter(lead => lead.status === status);
    }

    // 3. Assigned employee filter
    if (assignedEmployee && assignedEmployee !== 'all') {
      leads = leads.filter(lead => lead.assignedEmployee === assignedEmployee);
    }

    // 4. Date range filter
    if (startDate) {
      leads = leads.filter(lead => lead.createdDate >= startDate);
    }
    if (endDate) {
      leads = leads.filter(lead => lead.createdDate <= endDate);
    }

    // Sort by createdDate descending, then by id descending (so new leads show up first)
    leads.sort((a, b) => {
      const dateA = new Date(a.createdDate);
      const dateB = new Date(b.createdDate);
      if (dateA.getTime() !== dateB.getTime()) {
        return dateB.getTime() - dateA.getTime();
      }
      return parseInt(b.id) - parseInt(a.id);
    });

    const total = leads.length;

    // 5. Pagination
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const startIndex = (pageNum - 1) * limitNum;
    const paginatedLeads = leads.slice(startIndex, startIndex + limitNum);

    // Compute database-wide statistics (unfiltered stats)
    const allLeads = db.leads || [];
    const stats = {
      total: allLeads.length,
      new: allLeads.filter(l => l.status === 'New').length,
      contacted: allLeads.filter(l => l.status === 'Contacted').length,
      qualified: allLeads.filter(l => l.status === 'Qualified').length,
      lost: allLeads.filter(l => l.status === 'Lost').length
    };

    res.json({
      leads: paginatedLeads,
      total,
      page: pageNum,
      limit: limitNum,
      stats
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving leads data.', error: error.message });
  }
});

// POST /api/leads - create new lead
app.post('/api/leads', (req, res) => {
  try {
    const db = readDB();
    const { name, mobile, email, status, assignedEmployee, address, courseInterested, leadSource } = req.body;

    if (!name || !mobile || !email) {
      return res.status(400).json({ message: 'Name, Mobile, and Email are required.' });
    }

    const newLead = {
      id: Date.now().toString(),
      name,
      mobile,
      email,
      status: status || 'New',
      assignedEmployee: assignedEmployee || 'Unassigned',
      address: address || '',
      courseInterested: courseInterested || '',
      leadSource: leadSource || '',
      createdDate: new Date().toISOString().split('T')[0],
      notes: []
    };

    if (!db.leads) db.leads = [];
    db.leads.unshift(newLead);
    writeDB(db);
    res.status(201).json(newLead);
  } catch (error) {
    res.status(500).json({ message: 'Error creating lead.', error: error.message });
  }
});

// GET /api/leads/:id - get single lead
app.get('/api/leads/:id', (req, res) => {
  try {
    const db = readDB();
    const lead = db.leads.find(l => l.id === req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found.' });
    }
    res.json(lead);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving lead details.', error: error.message });
  }
});

// PUT /api/leads/:id - update lead
app.put('/api/leads/:id', (req, res) => {
  try {
    const db = readDB();
    const index = db.leads.findIndex(l => l.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ message: 'Lead not found.' });
    }

    const currentLead = db.leads[index];
    const { name, mobile, email, status, assignedEmployee, address, courseInterested, leadSource } = req.body;

    // Simple backend validations
    if (!name || !mobile || !email) {
      return res.status(400).json({ message: 'Name, Mobile, and Email are required.' });
    }

    // Keep original createdDate and notes, update other fields
    db.leads[index] = {
      ...currentLead,
      name,
      mobile,
      email,
      status,
      assignedEmployee,
      address: address !== undefined ? address : currentLead.address,
      courseInterested: courseInterested !== undefined ? courseInterested : currentLead.courseInterested,
      leadSource: leadSource !== undefined ? leadSource : currentLead.leadSource
    };

    writeDB(db);
    res.json(db.leads[index]);
  } catch (error) {
    res.status(500).json({ message: 'Error updating lead.', error: error.message });
  }
});

// POST /api/leads/:id/notes - add a note
app.post('/api/leads/:id/notes', (req, res) => {
  try {
    const db = readDB();
    const lead = db.leads.find(l => l.id === req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found.' });
    }

    const { text, createdBy } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Note text cannot be empty.' });
    }

    const newNote = {
      id: Date.now().toString(),
      text: text.trim(),
      createdBy: createdBy || 'Agent',
      createdDate: new Date().toISOString()
    };

    if (!lead.notes) {
      lead.notes = [];
    }
    lead.notes.unshift(newNote); // Add to the top of notes

    writeDB(db);
    res.status(201).json(newNote);
  } catch (error) {
    res.status(500).json({ message: 'Error adding note.', error: error.message });
  }
});

// PUT /api/leads/:id/notes/:noteId - edit a note
app.put('/api/leads/:id/notes/:noteId', (req, res) => {
  try {
    const db = readDB();
    const lead = db.leads.find(l => l.id === req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found.' });
    }

    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Note text cannot be empty.' });
    }

    const note = lead.notes ? lead.notes.find(n => n.id === req.params.noteId) : null;
    if (!note) {
      return res.status(404).json({ message: 'Note not found.' });
    }

    note.text = text.trim();
    note.createdDate = new Date().toISOString(); // Update timestamp on edit

    writeDB(db);
    res.json(note);
  } catch (error) {
    res.status(500).json({ message: 'Error updating note.', error: error.message });
  }
});

// DELETE /api/leads/:id/notes/:noteId - delete a note
app.delete('/api/leads/:id/notes/:noteId', (req, res) => {
  try {
    const db = readDB();
    const lead = db.leads.find(l => l.id === req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found.' });
    }

    const noteIndex = lead.notes ? lead.notes.findIndex(n => n.id === req.params.noteId) : -1;
    if (noteIndex === -1) {
      return res.status(404).json({ message: 'Note not found.' });
    }

    lead.notes.splice(noteIndex, 1);

    writeDB(db);
    res.json({ message: 'Note deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting note.', error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Mock REST API server running on http://localhost:${PORT}`);
});
