import DashboardMetrics from '../../src/components/dashboard/DashboardMetrics';

describe('DashboardMetrics', () => {
    it('показує завантаження та помилку', () => {
        const loadingStub = cy.stub().returns({ data: [], loading: true, error: null });
        cy.mount(<DashboardMetrics useFetchHook={loadingStub} />);
        cy.contains('Завантаження показників...').should('be.visible');

        const errorStub = cy.stub().returns({ data: [], loading: false, error: 'Помилка мережі' });
        cy.mount(<DashboardMetrics useFetchHook={errorStub} />);
        cy.contains('Помилка завантаження: Помилка мережі').should('be.visible');
    });

    it('показує нулі, якщо товарів ще немає', () => {
        const emptyStub = cy.stub().returns({ data: [], loading: false, error: null });
        cy.mount(<DashboardMetrics useFetchHook={emptyStub} />);

        cy.contains('ЗАГАЛЬНА ВИРУЧКА').should('be.visible');
        cy.contains('0.00₴').should('be.visible');
        cy.contains('0%').should('be.visible');
        cy.contains('0.0₴').should('be.visible');
    });

    it('правильно рахує виручку, витрати та брак', () => {
        const fetchStub = cy.stub().returns({
            data: [
                { id: 1, count: 10, buyPrice: 5, sellPrice: 12, expiryDays: 5, isDefect: false },
                { id: 2, count: 5, buyPrice: 4, sellPrice: 10, expiryDays: 2 },
                { id: 3, count: 5, buyPrice: 6, sellPrice: 15, expiryDays: 10, isDefect: true },
            ],
            loading: false,
            error: null,
        });

        cy.mount(<DashboardMetrics useFetchHook={fetchStub} />);
        cy.contains('20.00₴').should('be.visible');
        cy.contains('50%').should('be.visible');
        cy.contains('120.0₴').should('be.visible');
        cy.contains('100.0₴').should('be.visible');
    });
});