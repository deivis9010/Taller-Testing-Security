// Dashboard tests

describe('Pruebas en Dashboard', () => {
  // Login antes de cada test
  beforeEach(() => {       
   cy.visit('/login');
   cy.fixture('users.json').then((usersData) => {
       cy.mockLoginApi({ success: true });      
       cy.get('input[name="email"]').type(usersData.validUser.email);
       cy.get('input[name="password"]').type(usersData.validUser.password); 
       cy.get('input[type="submit"]').click();   
    }); 
    cy.wait('@loginSuccess');
    cy.url().should('include', '/admin');
  });

  describe('Carga de datos con fixtures:', () => {
    
    it('debe cargar y mostrar datos de aboutme desde fixture', () => {
      cy.intercept('GET', '**/v1/aboutme/', { fixture: 'aboutme.json' }).as('getAboutMe');      
      cy.visit('/dashboard');
      cy.wait('@getAboutMe');      
      
      cy.fixture('aboutme.json').then((aboutme) => {
        cy.contains(aboutme.name).should('be.visible');
        cy.contains(aboutme.job).should('be.visible');
      });
      cy.screenshot('dashboard-aboutme-loaded');
    });

    it('debe cargar y mostrar proyectos desde fixture', () => {
       cy.intercept('GET', '**/v1/projects/', { fixture: 'projects.json' }).as('getProjects');       
      cy.visit('/dashboard');
      cy.wait('@getProjects');
     
      cy.fixture('projects.json').then((projects) => {
        cy.contains(projects[0].title).should('be.visible');
        cy.contains(projects[0].description).should('be.visible');
      });
      
      cy.screenshot('dashboard-projects-loaded');
    });
  });

  describe('Estado de loading:', () => {
    
    it('debe mostrar loader mientras carga datos', () => {
      
      cy.mockDashboardApi({ delay: 1000 });      
      cy.visit('/dashboard');      
      cy.get('[data-testid="dashboard-loader"]').should('be.visible');        
      cy.wait(['@getAboutMe', '@getProjects']);      
      cy.get('[data-testid="dashboard-loader"]').should('not.exist');    
      cy.screenshot('dashboard-loading');
    });
  });

  describe('Manejo de errores:', () => {
    
    it('debe mostrar mensaje de error cuando falla la API', () => {
      
      cy.mockDashboardApi({ error: true });      
      cy.visit('/dashboard'); 
      cy.wait(['@getAboutMeError', '@getProjectsError']);
      cy.contains(/error/i).should('be.visible');      
      cy.screenshot('dashboard-error');
    });
  });

  describe('Navegación desde dashboard:', () => {
    
    beforeEach(() => {      
      cy.mockDashboardApi();
      cy.visit('/dashboard');
      cy.wait(['@getAboutMe', '@getProjects']);
    });

    it('debe navegar a Home desde el header', () => {
      cy.contains('a', /home|inicio/i).click();      
      cy.url().should('not.include', '/dashboard');
      cy.url().should('eq', Cypress.config().baseUrl + '/');      
      cy.screenshot('dashboard-navigate-home');
    });

    it('debe verificar que la URL cambia correctamente al navegar', () => {
      cy.url().should('include', '/dashboard');       
      cy.visit('/');           
      cy.url().should('not.include', '/dashboard');      
      cy.screenshot('dashboard-url-change');
    });
  });


});
