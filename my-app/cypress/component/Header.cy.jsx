import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Header } from '../../src/components/common/Header';

const PathDisplay = () => {
    const location = useLocation();
    return <div>{location.pathname}</div>;
};

describe('Header', () => {
    it('відображає логотип та посилання меню', () => {
        cy.mount(
            <MemoryRouter initialEntries={['/home']}>
                <Header />
            </MemoryRouter>
        );

        cy.contains('Florasye').should('be.visible');
        cy.contains('a', 'Головна').should('have.attr', 'href', '/home');
        cy.contains('a', 'Склад & Фінанси').should('have.attr', 'href', '/warehouse');
        cy.contains('a', 'Логістика').should('have.attr', 'href', '/logistics');
        cy.contains('button', 'Sign in').should('be.visible');
    });

    it('переходить на сторінку входу при кліку на Sign in', () => {
        cy.mount(
            <MemoryRouter initialEntries={['/home']}>
                <Header />
                <Routes>
                    <Route path="*" element={<PathDisplay />} />
                </Routes>
            </MemoryRouter>
        );

        cy.contains('button', 'Sign in').click();
        cy.contains('/login').should('be.visible');
    });
});