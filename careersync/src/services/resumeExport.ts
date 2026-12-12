// ============================================================================
// CareerSync - Resume Export Pipeline
// Generates: A4 PDF (via @react-pdf/renderer), DOCX (via docx), JSON
// College-compliant templates with ATS optimization
// ============================================================================

import type { ResumeData, ExportOptions } from '../types';
import { Document, Packer, Paragraph, TextRun, AlignmentType, BorderStyle, PageOrientation } from 'docx';
import { saveAs } from 'file-saver';

// ============================================================================
// Common Resume Content Helpers
// ============================================================================

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ============================================================================
// HTML Resume Renderer (for PDF via print)
// ============================================================================

export function renderResumeHTML(resume: ResumeData, template: 'college' | 'industry' | 'minimal' = 'college'): string {
  const isCollege = template === 'college';
  
  const skillsHtml = `
    <div class="section">
      <h2 class="section-title">TECHNICAL SKILLS</h2>
      ${resume.skills.languages.length > 0 ? `
        <div class="skill-group">
          <span class="skill-category">Languages:</span>
          <span class="skill-list">${resume.skills.languages.join(', ')}</span>
        </div>` : ''}
      ${resume.skills.frameworks.length > 0 ? `
        <div class="skill-group">
          <span class="skill-category">Frameworks & Libraries:</span>
          <span class="skill-list">${resume.skills.frameworks.join(', ')}</span>
        </div>` : ''}
      ${resume.skills.tools.length > 0 ? `
        <div class="skill-group">
          <span class="skill-category">Tools & Platforms:</span>
          <span class="skill-list">${resume.skills.tools.join(', ')}</span>
        </div>` : ''}
      ${resume.skills.concepts && resume.skills.concepts.length > 0 ? `
        <div class="skill-group">
          <span class="skill-category">Core Concepts:</span>
          <span class="skill-list">${resume.skills.concepts.join(', ')}</span>
        </div>` : ''}
      ${resume.skills.softSkills && resume.skills.softSkills.length > 0 ? `
        <div class="skill-group">
          <span class="skill-category">Soft Skills:</span>
          <span class="skill-list">${resume.skills.softSkills.join(', ')}</span>
        </div>` : ''}
    </div>
  `;

  const educationHtml = resume.education.map(edu => `
    <div class="entry">
      <div class="entry-header">
        <div>
          <div class="entry-title">${escapeHtml(edu.institution)}</div>
          <div class="entry-subtitle">${escapeHtml(edu.degree)}${edu.gpa ? ` • ${escapeHtml(edu.gpa)}` : ''}</div>
          ${edu.location ? `<div class="entry-location">${escapeHtml(edu.location)}</div>` : ''}
        </div>
        <div class="entry-period">${escapeHtml(edu.period)}</div>
      </div>
    </div>
  `).join('');

  const certificationsHtml = resume.certifications.length > 0 ? `
    <div class="section">
      <h2 class="section-title">CERTIFICATIONS</h2>
      ${resume.certifications.map(cert => `
        <div class="entry">
          <div class="entry-header">
            <div>
              <div class="entry-title">${escapeHtml(cert.name)}</div>
              <div class="entry-subtitle">${escapeHtml(cert.issuer)}${cert.credentialId ? ` • ${escapeHtml(cert.credentialId)}` : ''}</div>
            </div>
            <div class="entry-period">${escapeHtml(cert.date)}</div>
          </div>
        </div>
      `).join('')}
    </div>
  ` : '';

  const projectsHtml = resume.projects.map(proj => `
    <div class="entry">
      <div class="entry-header">
        <div>
          <div class="entry-title">${escapeHtml(proj.name)}${proj.url ? ` <a href="${proj.url}" target="_blank" class="link">🔗</a>` : ''}${proj.homepage ? ` <a href="${proj.homepage}" target="_blank" class="link">🌐</a>` : ''}</div>
          <div class="entry-subtitle">${escapeHtml(proj.technologies.join(', '))}</div>
        </div>
      </div>
      <ul class="bullet-points">
        ${proj.description.map(d => `<li>${escapeHtml(d)}</li>`).join('')}
      </ul>
    </div>
  `).join('');

  const experienceHtml = resume.experience.map(exp => `
    <div class="entry">
      <div class="entry-header">
        <div>
          <div class="entry-title">${escapeHtml(exp.title)}</div>
          <div class="entry-subtitle">${escapeHtml(exp.company)}</div>
        </div>
        <div class="entry-period">${escapeHtml(exp.period)}</div>
      </div>
      <ul class="bullet-points">
        ${exp.description.map(d => `<li>${escapeHtml(d)}</li>`).join('')}
      </ul>
    </div>
  `).join('');

  const achievementsHtml = resume.achievements && resume.achievements.length > 0 ? `
    <div class="section">
      <h2 class="section-title">ACHIEVEMENTS</h2>
      ${resume.achievements.map(ach => `
        <div class="entry">
          <div class="entry-header">
            <div>
              <div class="entry-title">${escapeHtml(ach.title)}</div>
            </div>
            <div class="entry-period">${escapeHtml(ach.date)}</div>
          </div>
          <div class="entry-detail">${escapeHtml(ach.description)}</div>
        </div>
      `).join('')}
    </div>
  ` : '';

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(resume.fullName)} - Resume</title>
  <style>
    @page {
      size: A4;
      margin: 20mm 15mm;
    }
    
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    
    body {
      font-family: Georgia, Cambria, "Times New Roman", serif;
      font-size: 10.5pt;
      line-height: 1.45;
      color: #1a1a1a;
      background: white;
      padding: 0;
    }
    
    .resume-container {
      max-width: 100%;
      margin: 0 auto;
    }
    
    /* Header */
    .header {
      text-align: center;
      margin-bottom: 16px;
      border-bottom: 2px solid #1a1a1a;
      padding-bottom: 12px;
    }
    
    .name {
      font-size: 22pt;
      font-weight: bold;
      letter-spacing: 1px;
      margin-bottom: 4px;
      text-transform: uppercase;
    }
    
    .title {
      font-size: 11pt;
      font-weight: normal;
      color: #333;
      margin-bottom: 8px;
    }
    
    .contact {
      font-size: 9pt;
      color: #444;
      font-family: "JetBrains Mono", Consolas, monospace;
    }
    
    .contact a {
      color: #2563eb;
      text-decoration: none;
    }
    
    .contact a:hover {
      text-decoration: underline;
    }
    
    .contact span {
      margin: 0 8px;
    }
    
    @media print {
      .contact a {
        color: #1a1a1a;
        text-decoration: none;
      }
    }
    
    /* Sections */
    .section {
      margin-bottom: 14px;
    }
    
    .section-title {
      font-size: 10.5pt;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #1a1a1a;
      border-bottom: 1px solid #1a1a1a;
      padding-bottom: 3px;
      margin-bottom: 8px;
    }
    
    /* Entries */
    .entry {
      margin-bottom: 10px;
      page-break-inside: avoid;
    }
    
    .entry-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 4px;
    }
    
    .entry-title {
      font-weight: bold;
      font-size: 10.5pt;
    }
    
    .entry-subtitle {
      font-size: 9.5pt;
      color: #333;
      margin-top: 1px;
    }
    
    .entry-location {
      font-size: 9pt;
      color: #555;
      margin-top: 1px;
    }
    
    .entry-period {
      font-size: 9.5pt;
      color: #444;
      white-space: nowrap;
      font-family: "JetBrains Mono", Consolas, monospace;
      flex-shrink: 0;
    }
    
    .entry-detail {
      font-size: 9pt;
      color: #444;
      margin-top: 3px;
      font-style: italic;
    }
    
    .bullet-points {
      margin: 4px 0 0 16px;
      padding: 0;
    }
    
    .bullet-points li {
      font-size: 9.5pt;
      line-height: 1.5;
      margin-bottom: 2px;
      list-style: none;
      position: relative;
      padding-left: 12px;
    }
    
    .bullet-points li::before {
      content: "•";
      position: absolute;
      left: 0;
      color: #1a1a1a;
      font-weight: bold;
    }
    
    .skill-group {
      margin-bottom: 4px;
      display: flex;
      gap: 8px;
    }
    
    .skill-category {
      font-weight: bold;
      font-size: 9.5pt;
      min-width: 140px;
      flex-shrink: 0;
    }
    
    .skill-list {
      font-size: 9.5pt;
      color: #333;
    }
    
    .link {
      color: #2563eb;
      text-decoration: none;
      font-size: 9pt;
    }
    
    .link:hover {
      text-decoration: underline;
    }
    
    @media print {
      .link {
        color: #1a1a1a;
        text-decoration: none;
      }
      
      .no-print {
        display: none !important;
      }
      
      body {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
    }
    
    /* Two-column layout for skills in industry template */
    @media screen and (min-width: 600px) {
      .skills-two-col {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
    }
  </style>
</head>
<body>
  <div class="resume-container">
    <!-- Header -->
    <header class="header">
      <div class="name">${escapeHtml(resume.fullName.toUpperCase())}</div>
      <div class="title">${escapeHtml(resume.title)}</div>
      <div class="contact">
        ${resume.email ? `<span>✉ ${escapeHtml(resume.email)}</span>` : ''}
        ${resume.phone ? `<span>☎ ${escapeHtml(resume.phone)}</span>` : ''}
        ${resume.location ? `<span>📍 ${escapeHtml(resume.location)}</span>` : ''}
        ${resume.linkedinUrl ? `<span><a href="${escapeHtml(resume.linkedinUrl)}" target="_blank">LinkedIn</a></span>` : ''}
        ${resume.githubUrl ? `<span><a href="${escapeHtml(resume.githubUrl)}" target="_blank">GitHub</a></span>` : ''}
        ${resume.website ? `<span><a href="${escapeHtml(resume.website)}" target="_blank">Portfolio</a></span>` : ''}
      </div>
    </header>
    
    <!-- Summary -->
    ${resume.summary ? `
      <div class="section">
        <h2 class="section-title">PROFESSIONAL SUMMARY</h2>
        <p style="font-size: 9.5pt; line-height: 1.5; text-align: justify;">${escapeHtml(resume.summary)}</p>
      </div>
    ` : ''}
    
    <!-- Education -->
    <div class="section">
      <h2 class="section-title">EDUCATION</h2>
      ${educationHtml}
    </div>
    
    <!-- Certifications -->
    ${certificationsHtml}
    
    <!-- Skills -->
    ${skillsHtml}
    
    <!-- Projects -->
    ${resume.projects.length > 0 ? `
      <div class="section">
        <h2 class="section-title">PROJECTS</h2>
        ${projectsHtml}
      </div>
    ` : ''}
    
    <!-- Experience -->
    ${resume.experience.length > 0 ? `
      <div class="section">
        <h2 class="section-title">${isCollege ? 'INTERNSHIPS & EXPERIENCE' : 'PROFESSIONAL EXPERIENCE'}</h2>
        ${experienceHtml}
      </div>
    ` : ''}
    
    <!-- Achievements -->
    ${achievementsHtml}
  </div>
  
  <script>
    // Auto-print if ?print=true
    if (new URLSearchParams(window.location.search).has('print')) {
      window.onload = () => window.print();
    }
  </script>
</body>
</html>
  `;
}

// ============================================================================
// PDF Export (via browser print - high quality, A4)
// ============================================================================

export function exportToPDF(resume: ResumeData, options: ExportOptions): void {
  const html = renderResumeHTML(resume, options.template);
  
  // Open in new window for printing
  const printWindow = window.open('', '_blank', 'width=800,height=1000');
  if (!printWindow) {
    alert('Please allow popups to generate PDF');
    return;
  }
  
  printWindow.document.write(html);
  printWindow.document.close();
  
  // Wait for render then print
  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.print();
      // Don't close - user needs to save as PDF from print dialog
    }, 500);
  };
}

// ============================================================================
// DOCX Export (using docx library)
// ============================================================================

function createDocxBulletPoint(text: string): Paragraph {
  return new Paragraph({
    children: [
      new TextRun({ text: '• ', bold: true, size: 20 }),
      new TextRun({ text: text, size: 20, font: 'Georgia' }),
    ],
    spacing: { after: 60, before: 20 },
    indent: { left: 720, hanging: 360 },
  });
}

function createDocxSkillLine(category: string, items: string[]): Paragraph {
  return new Paragraph({
    children: [
      new TextRun({ text: `${category}: `, bold: true, size: 20, font: 'Georgia' }),
      new TextRun({ text: items.join(', '), size: 20, font: 'Georgia' }),
    ],
    spacing: { after: 80, before: 40 },
  });
}

export async function exportToDOCX(resume: ResumeData): Promise<void> {
  const children: Paragraph[] = [];

  // Header
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: resume.fullName.toUpperCase(),
          bold: true,
          size: 44,
          font: 'Georgia',
        }),
      ],
      spacing: { after: 80 },
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: resume.title,
          size: 22,
          font: 'Georgia',
          color: '333333',
        }),
      ],
      spacing: { after: 120 },
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ text: resume.email, size: 18, font: 'Consolas' }),
        resume.phone ? new TextRun({ text: `  |  ${resume.phone}`, size: 18, font: 'Consolas' }) : null,
        resume.location ? new TextRun({ text: `  |  ${resume.location}`, size: 18, font: 'Consolas' }) : null,
        resume.linkedinUrl ? new TextRun({ text: `  |  LinkedIn`, size: 18, font: 'Consolas' }) : null,
        resume.githubUrl ? new TextRun({ text: `  |  GitHub`, size: 18, font: 'Consolas' }) : null,
      ].filter(Boolean) as TextRun[],
      spacing: { after: 160 },
    }),
    new Paragraph({
      border: { bottom: { color: '1a1a1a', style: BorderStyle.SINGLE, size: 4 } },
      spacing: { after: 160 },
    })
  );

  // Summary
  if (resume.summary) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: 'PROFESSIONAL SUMMARY', bold: true, size: 20, font: 'Georgia', allCaps: true })],
        spacing: { after: 40, before: 80 },
        border: { bottom: { color: '1a1a1a', style: BorderStyle.SINGLE, size: 2 } },
      }),
      new Paragraph({
        children: [new TextRun({ text: resume.summary, size: 19, font: 'Georgia' })],
        spacing: { after: 120 },
        alignment: AlignmentType.JUSTIFIED,
      })
    );
  }

  // Education
  children.push(
    new Paragraph({
      children: [new TextRun({ text: 'EDUCATION', bold: true, size: 20, font: 'Georgia', allCaps: true })],
      spacing: { after: 40, before: 80 },
      border: { bottom: { color: '1a1a1a', style: BorderStyle.SINGLE, size: 2 } },
    })
  );

  resume.education.forEach(edu => {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: edu.institution, bold: true, size: 20, font: 'Georgia' }),
          new TextRun({ text: `  ${edu.period}`, size: 18, font: 'Consolas' }),
        ],
        spacing: { after: 20 },
      }),
      new Paragraph({
        children: [
          new TextRun({ text: `${edu.degree}${edu.gpa ? `  |  ${edu.gpa}` : ''}`, size: 19, font: 'Georgia' }),
        ],
        spacing: { after: 20 },
      }),
      ...(edu.location ? [new Paragraph({
        children: [new TextRun({ text: edu.location, size: 18, font: 'Georgia', color: '555555' })],
        spacing: { after: 60 },
      })] : []),
    );
  });

  // Certifications
  if (resume.certifications.length > 0) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: 'CERTIFICATIONS', bold: true, size: 20, font: 'Georgia', allCaps: true })],
        spacing: { after: 40, before: 80 },
        border: { bottom: { color: '1a1a1a', style: BorderStyle.SINGLE, size: 2 } },
      })
    );
    
    resume.certifications.forEach(cert => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: cert.name, bold: true, size: 19, font: 'Georgia' }),
            new TextRun({ text: `  ${cert.date}`, size: 18, font: 'Consolas' }),
          ],
          spacing: { after: 20 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: `${cert.issuer}${cert.credentialId ? `  |  ${cert.credentialId}` : ''}`, size: 19, font: 'Georgia' }),
          ],
          spacing: { after: 60 },
        })
      );
    });
  }

  // Skills
  children.push(
    new Paragraph({
      children: [new TextRun({ text: 'TECHNICAL SKILLS', bold: true, size: 20, font: 'Georgia', allCaps: true })],
      spacing: { after: 40, before: 80 },
      border: { bottom: { color: '1a1a1a', style: BorderStyle.SINGLE, size: 2 } },
    })
  );

  if (resume.skills.languages.length > 0) {
    children.push(createDocxSkillLine('Languages', resume.skills.languages));
  }
  if (resume.skills.frameworks.length > 0) {
    children.push(createDocxSkillLine('Frameworks & Libraries', resume.skills.frameworks));
  }
  if (resume.skills.tools.length > 0) {
    children.push(createDocxSkillLine('Tools & Platforms', resume.skills.tools));
  }
  if (resume.skills.concepts && resume.skills.concepts.length > 0) {
    children.push(createDocxSkillLine('Core Concepts', resume.skills.concepts));
  }
  if (resume.skills.softSkills && resume.skills.softSkills.length > 0) {
    children.push(createDocxSkillLine('Soft Skills', resume.skills.softSkills));
  }

  // Projects
  if (resume.projects.length > 0) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: 'PROJECTS', bold: true, size: 20, font: 'Georgia', allCaps: true })],
        spacing: { after: 40, before: 80 },
        border: { bottom: { color: '1a1a1a', style: BorderStyle.SINGLE, size: 2 } },
      })
    );
    
    resume.projects.forEach(proj => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: proj.name, bold: true, size: 19, font: 'Georgia' }),
          ],
          spacing: { after: 20 },
        }),
        new Paragraph({
          children: [new TextRun({ text: proj.technologies.join(', '), size: 18, font: 'Georgia', color: '333333' })],
          spacing: { after: 20 },
        }),
        ...proj.description.map(createDocxBulletPoint)
      );
    });
  }

  // Experience
  if (resume.experience.length > 0) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: 'PROFESSIONAL EXPERIENCE', bold: true, size: 20, font: 'Georgia', allCaps: true })],
        spacing: { after: 40, before: 80 },
        border: { bottom: { color: '1a1a1a', style: BorderStyle.SINGLE, size: 2 } },
      })
    );
    
    resume.experience.forEach(exp => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: exp.title, bold: true, size: 19, font: 'Georgia' }),
            new TextRun({ text: `  ${exp.period}`, size: 18, font: 'Consolas' }),
          ],
          spacing: { after: 20 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: exp.company, size: 19, font: 'Georgia' }),
          ],
          spacing: { after: 20 },
        }),
        ...exp.description.map(createDocxBulletPoint)
      );
    });
  }

  // Achievements
  if (resume.achievements && resume.achievements.length > 0) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: 'ACHIEVEMENTS', bold: true, size: 20, font: 'Georgia', allCaps: true })],
        spacing: { after: 40, before: 80 },
        border: { bottom: { color: '1a1a1a', style: BorderStyle.SINGLE, size: 2 } },
      })
    );
    
    resume.achievements.forEach(ach => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: ach.title, bold: true, size: 19, font: 'Georgia' }),
            new TextRun({ text: `  ${ach.date}`, size: 18, font: 'Consolas' }),
          ],
          spacing: { after: 20 },
        }),
        new Paragraph({
          children: [new TextRun({ text: ach.description, size: 19, font: 'Georgia' })],
          spacing: { after: 60 },
        })
      );
    });
  }

  // Create document
  const doc = new Document({
    sections: [{
      properties: {
        page: {
          size: { orientation: PageOrientation.PORTRAIT },
          margin: { top: 720, right: 567, bottom: 720, left: 567 }, // ~20mm margins
        },
      },
      children,
    }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${resume.fullName.replace(/\s+/g, '_')}_Resume.docx`);
}

// ============================================================================
// JSON Export (JSON Resume compatible)
// ============================================================================

export function exportToJSON(resume: ResumeData): void {
  const jsonResume = {
    schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: resume.fullName,
      label: resume.title,
      email: resume.email,
      phone: resume.phone,
      location: resume.location ? { city: resume.location.split(',')[0], countryCode: resume.location.split(',')[1]?.trim() } : undefined,
      profiles: [
        resume.linkedinUrl && { network: 'LinkedIn', username: resume.linkedinUrl, url: resume.linkedinUrl },
        resume.githubUrl && { network: 'GitHub', username: resume.githubUrl, url: resume.githubUrl },
        resume.website && { network: 'Portfolio', username: resume.website, url: resume.website },
      ].filter(Boolean),
      summary: resume.summary,
    },
    education: resume.education.map(edu => ({
      institution: edu.institution,
      studyType: edu.degree,
      startDate: edu.period.split(' - ')[0],
      endDate: edu.period.split(' - ')[1] !== 'Present' ? edu.period.split(' - ')[1] : undefined,
      gpa: edu.gpa,
    })),
    work: resume.experience.map(exp => ({
      company: exp.company,
      position: exp.title,
      startDate: exp.period.split(' - ')[0],
      endDate: exp.period.split(' - ')[1] !== 'Present' ? exp.period.split(' - ')[1] : undefined,
      summary: exp.description.join(' '),
      highlights: exp.description,
    })),
    projects: resume.projects.map(proj => ({
      name: proj.name,
      description: proj.description.join(' '),
      highlights: proj.description,
      keywords: proj.technologies,
      url: proj.url,
    })),
    certificates: resume.certifications.map(cert => ({
      name: cert.name,
      issuer: cert.issuer,
      date: cert.date,
      id: cert.credentialId,
      url: cert.credentialUrl,
    })),
    skills: [
      resume.skills.languages.length > 0 && { name: 'Languages', keywords: resume.skills.languages },
      resume.skills.frameworks.length > 0 && { name: 'Frameworks & Libraries', keywords: resume.skills.frameworks },
      resume.skills.tools.length > 0 && { name: 'Tools & Platforms', keywords: resume.skills.tools },
      resume.skills.concepts && resume.skills.concepts.length > 0 && { name: 'Core Concepts', keywords: resume.skills.concepts },
      resume.skills.softSkills && resume.skills.softSkills.length > 0 && { name: 'Soft Skills', keywords: resume.skills.softSkills },
    ].filter(Boolean),
    awards: resume.achievements?.map(ach => ({
      title: ach.title,
      date: ach.date,
      summary: ach.description,
    })) || [],
  };

  const blob = new Blob([JSON.stringify(jsonResume, null, 2)], { type: 'application/json' });
  saveAs(blob, `${resume.fullName.replace(/\s+/g, '_')}_Resume.json`);
}

// ============================================================================
// Main Export Function
// ============================================================================

export async function exportResume(
  resume: ResumeData,
  options: ExportOptions
): Promise<void> {
  switch (options.format) {
    case 'pdf':
      exportToPDF(resume, options);
      break;
    case 'docx':
      await exportToDOCX(resume);
      break;
    case 'json':
      exportToJSON(resume);
      break;
  }
}
