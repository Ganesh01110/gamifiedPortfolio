import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';
import projectsData from '../data/projects.json';
import productionProjectsData from '../data/productionProjects.json';
import educationData from '../data/education.json';
import engineeringNotesData from '../data/engineeringNotes.json';
import charactersData from '../data/characters.json';

describe('Data Integrity Tests', () => {
    describe('Projects Data', () => {
        it('should have all required fields for each project', () => {
            projectsData.forEach(project => {
                expect(project.id).toBeDefined();
                expect(project.name).toBeDefined();
                expect(typeof project.mockup).toBe('string');
                expect(project.mockup.length).toBeGreaterThan(0);
            });
        });

        it('should have unique project IDs', () => {
            const ids = projectsData.map(p => p.id);
            const uniqueIds = new Set(ids);
            expect(uniqueIds.size).toBe(ids.length);
        });
    });

    describe('Characters Data', () => {
        it('should have valid animation sequences', () => {
            charactersData.forEach(char => {
                expect(char.assets).toBeDefined();
                expect(char.assets.idle).toContain('.gif');
                expect(char.assets.attack1).toContain('.gif');
            });
        });

        it('should have unique character IDs', () => {
            const ids = charactersData.map(c => c.id);
            const uniqueIds = new Set(ids);
            expect(uniqueIds.size).toBe(ids.length);
        });
    });

    describe('Production Projects, Education & Notes Integrity', () => {
        const publicDir = path.join(process.cwd(), 'public');

        it('should have valid production projects and existing logo/snapshot assets', () => {
            const projects = productionProjectsData.professionalProjects;
            expect(projects.length).toBeGreaterThan(0);
            const ids = new Set(projects.map(p => p.id));
            expect(ids.size).toBe(projects.length);

            projects.forEach(project => {
                if (project.logo) {
                    const logoPath = path.join(publicDir, project.logo.replace(/^\//, ''));
                    expect(fs.existsSync(logoPath)).toBe(true);
                }
                if (project.snapshots) {
                    project.snapshots.forEach(snap => {
                        const snapPath = path.join(publicDir, snap.src.replace(/^\//, ''));
                        expect(fs.existsSync(snapPath)).toBe(true);
                    });
                }
            });
        });

        it('should have valid education and engineering notes data', () => {
            expect(educationData.length).toBeGreaterThanOrEqual(5);
            expect(engineeringNotesData.length).toBeGreaterThan(0);
        });
    });
});
