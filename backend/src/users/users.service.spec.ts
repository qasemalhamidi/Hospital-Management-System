import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Repository, SelectQueryBuilder } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRole } from '../common/enums/user-role.enum';

jest.mock('bcrypt');

describe('UsersService', () => {
  let service: UsersService;
  let repo: jest.Mocked<Partial<Repository<User>>>;
  let mockQueryBuilder: jest.Mocked<Partial<SelectQueryBuilder<User>>>;

  const mockUser: User = {
    id: 1,
    fullName: 'Dr. John Doe',
    email: 'john.doe@hospital.com',
    phone: '+1234567890',
    hashedPassword: 'hashed_password_123',
    role: UserRole.DOCTOR,
    isActive: true,
    isVerified: true,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    lastLogin: null,
  };

  beforeEach(async () => {
    mockQueryBuilder = {
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn(),
    };

    repo = {
      findOne: jest.fn(),
      find: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      remove: jest.fn(),
      update: jest.fn(),
      createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: repo,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createUserDto: CreateUserDto = {
      fullName: 'Dr. John Doe',
      email: 'john.doe@hospital.com',
      phone: '+1234567890',
      password: 'password123',
      role: UserRole.DOCTOR,
    };

    it('should successfully create a new user and delete hashedPassword from return value', async () => {
      (repo.findOne as jest.Mock).mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_password_123');

      const createdEntity = {
        ...mockUser,
        hashedPassword: 'hashed_password_123',
      };
      (repo.create as jest.Mock).mockReturnValue(createdEntity);
      (repo.save as jest.Mock).mockResolvedValue({ ...createdEntity });

      const result = await service.create(createUserDto);

      expect(repo.findOne).toHaveBeenCalledWith({ where: { email: createUserDto.email } });
      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
      expect(repo.create).toHaveBeenCalledWith({
        fullName: createUserDto.fullName,
        email: createUserDto.email,
        phone: createUserDto.phone,
        hashedPassword: 'hashed_password_123',
        role: createUserDto.role,
      });
      expect(repo.save).toHaveBeenCalled();
      expect(result.email).toBe(createUserDto.email);
      expect((result as any).hashedPassword).toBeUndefined();
    });

    it('should throw ConflictException if email is already registered', async () => {
      (repo.findOne as jest.Mock).mockResolvedValue(mockUser);

      await expect(service.create(createUserDto)).rejects.toThrow(
        new ConflictException('Email already registered'),
      );

      expect(repo.findOne).toHaveBeenCalledWith({ where: { email: createUserDto.email } });
      expect(bcrypt.hash).not.toHaveBeenCalled();
      expect(repo.create).not.toHaveBeenCalled();
      expect(repo.save).not.toHaveBeenCalled();
    });
  });

  describe('count', () => {
    it('should return total count of users', async () => {
      (repo.count as jest.Mock).mockResolvedValue(15);

      const count = await service.count();

      expect(repo.count).toHaveBeenCalledTimes(1);
      expect(count).toBe(15);
    });
  });

  describe('findAll', () => {
    it('should return an array of users', async () => {
      const usersList = [mockUser, { ...mockUser, id: 2, email: 'nurse@hospital.com', role: UserRole.NURSE }];
      (repo.find as jest.Mock).mockResolvedValue(usersList);

      const result = await service.findAll();

      expect(repo.find).toHaveBeenCalledTimes(1);
      expect(result).toEqual(usersList);
      expect(result).toHaveLength(2);
    });
  });

  describe('findOne', () => {
    it('should return a user if found by id', async () => {
      (repo.findOne as jest.Mock).mockResolvedValue(mockUser);

      const result = await service.findOne(1);

      expect(repo.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(result).toEqual(mockUser);
    });

    it('should throw NotFoundException if user is not found', async () => {
      (repo.findOne as jest.Mock).mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(
        new NotFoundException('User not found'),
      );

      expect(repo.findOne).toHaveBeenCalledWith({ where: { id: 999 } });
    });
  });

  describe('findByEmailWithPassword', () => {
    it('should return user with hashed password using query builder', async () => {
      const userWithHash = { ...mockUser, hashedPassword: 'hashed_password_123' };
      (mockQueryBuilder.getOne as jest.Mock).mockResolvedValue(userWithHash);

      const result = await service.findByEmailWithPassword('john.doe@hospital.com');

      expect(repo.createQueryBuilder).toHaveBeenCalledWith('user');
      expect(mockQueryBuilder.addSelect).toHaveBeenCalledWith('user.hashedPassword');
      expect(mockQueryBuilder.where).toHaveBeenCalledWith('user.email = :email', {
        email: 'john.doe@hospital.com',
      });
      expect(mockQueryBuilder.getOne).toHaveBeenCalledTimes(1);
      expect(result).toEqual(userWithHash);
    });

    it('should return null if user does not exist in query builder', async () => {
      (mockQueryBuilder.getOne as jest.Mock).mockResolvedValue(null);

      const result = await service.findByEmailWithPassword('unknown@hospital.com');

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    const updateDto: UpdateUserDto = {
      fullName: 'Dr. Johnathan Doe',
      phone: '+9876543210',
    };

    it('should update and save the user if found', async () => {
      const existingUser = { ...mockUser };
      (repo.findOne as jest.Mock).mockResolvedValue(existingUser);
      (repo.save as jest.Mock).mockImplementation(async (entity) => entity);

      const result = await service.update(1, updateDto);

      expect(repo.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(repo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          ...mockUser,
          fullName: 'Dr. Johnathan Doe',
          phone: '+9876543210',
        }),
      );
      expect(result.fullName).toBe('Dr. Johnathan Doe');
      expect(result.phone).toBe('+9876543210');
    });

    it('should throw NotFoundException if user to update does not exist', async () => {
      (repo.findOne as jest.Mock).mockResolvedValue(null);

      await expect(service.update(999, updateDto)).rejects.toThrow(
        new NotFoundException('User not found'),
      );

      expect(repo.save).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should remove user when found', async () => {
      (repo.findOne as jest.Mock).mockResolvedValue(mockUser);
      (repo.remove as jest.Mock).mockResolvedValue(mockUser);

      await service.remove(1);

      expect(repo.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(repo.remove).toHaveBeenCalledWith(mockUser);
    });

    it('should throw NotFoundException when removing a non-existent user', async () => {
      (repo.findOne as jest.Mock).mockResolvedValue(null);

      await expect(service.remove(999)).rejects.toThrow(
        new NotFoundException('User not found'),
      );

      expect(repo.remove).not.toHaveBeenCalled();
    });
  });

  describe('updateLastLogin', () => {
    it('should update the last login timestamp for the specified user', async () => {
      (repo.update as jest.Mock).mockResolvedValue({ affected: 1 });

      await service.updateLastLogin(1);

      expect(repo.update).toHaveBeenCalledWith(1, {
        lastLogin: expect.any(Date),
      });
    });
  });
});
