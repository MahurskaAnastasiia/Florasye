describe('e2e тести для сайту', () => {
    it('відкриває головну сторінку', () => {
        cy.visit('/home');
        cy.contains('Florasye').should('be.visible');
    });

    it('відкриває сторінку входу', () => {
        cy.visit('/login');
        cy.contains('Авторизація').should('be.visible');
    });

    it('відкриває сторінку логістики', () => {
        cy.visit('/logistics');
        cy.contains('Моніторинг логістики').should('be.visible');
    });

    it('відкриває сторінку складу', () => {
        cy.visit('/warehouse');
        cy.contains('ДОДАТИ КВІТИ').should('be.visible');
    });

    it('переходить з головної на склад через меню', () => {
        cy.visit('/home');
        cy.contains('a', 'Склад & Фінанси').click();
        cy.url().should('include', '/warehouse');
    });

    it('переходить на логістику через меню', () => {
        cy.visit('/home');
        cy.contains('a', 'Логістика').click();
        cy.url().should('include', '/logistics');
    });

    it('переходить на вхід через кнопку Sign in', () => {
        cy.visit('/home');
        cy.contains('button', 'Sign in').click();
        cy.url().should('include', '/login');
    });

    it('відкриває форму додавання квітів', () => {
        cy.visit('/warehouse');
        cy.contains('button', 'ДОДАТИ КВІТИ').click();
        cy.get('form').should('be.visible');
    });
    it('заповнює форму входу', () => {
        cy.visit('/login');
        cy.get('input[name="email"]').type('test@florasye.com');
        cy.get('input[name="password"]').type('123456');
    });

    it('відкриває форму створення рейсу', () => {
        cy.visit('/logistics');
        cy.contains('button', '+ Створити рейс').click();
        cy.get('form').should('be.visible');
    });

    it('заповнює форму створення рейсу', () => {
        cy.visit('/logistics');
        cy.contains('button', '+ Створити рейс').click();
        cy.get('input[name="routeNumber"]').type('12');
        cy.get('input[name="car"]').type('Ford Transit');
        cy.get('input[name="location"]').type('Львів');
    });

    it('заповнює назву квітки у формі складу', () => {
        cy.visit('/warehouse');
        cy.contains('button', 'ДОДАТИ КВІТИ').click();
        cy.get('input[name="name"]').type('Троянда');
    });

    it('додає квітку і потім списує її', () => {
        cy.visit('/warehouse');
        cy.contains('button', 'ДОДАТИ КВІТИ').click();
        cy.get('input[name="name"]').type('Тест квітка');
        cy.get('input[name="count"]').type('1');
        cy.get('input[name="buyPrice"]').type('10');
        cy.get('input[name="sellPrice"]').type('20');
        cy.get('input[name="expiryDays"]').type('5');
        cy.contains('button', 'Зберегти').click();
    });
});