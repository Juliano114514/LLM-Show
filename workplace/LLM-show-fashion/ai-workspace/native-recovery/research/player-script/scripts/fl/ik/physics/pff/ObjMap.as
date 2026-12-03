package fl.ik.physics.pff
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.*;
   import flash.net.*;
   
   internal class ObjMap
   {
      
      private var m_objMap:Array = new Array();
      
      private var m_objCounter:int = 1;
      
      public function ObjMap()
      {
         super();
         this.m_objMap[0] = null;
      }
      
      public function createIDForObject(param1:PffObj) : uint
      {
         var _loc2_:uint = this.m_objCounter++;
         this.m_objMap[_loc2_] = param1;
         param1.setID(_loc2_);
         return _loc2_;
      }
      
      public function clearID(param1:uint) : void
      {
         this.m_objMap[param1] = null;
      }
      
      public function getWorldFromID(param1:uint) : PffWorld
      {
         var _loc2_:PffWorld = this.m_objMap[param1];
         if(_loc2_ == null)
         {
            trace("*** world ID " + param1 + " undefined ***");
            return null;
         }
         if(_loc2_.getType() != PffObj.kTypeWorld)
         {
            trace("*** id " + param1 + " is not type World ***");
            return null;
         }
         return _loc2_;
      }
      
      public function getBodyFromID(param1:uint) : RigidBody
      {
         var _loc2_:RigidBody = this.m_objMap[param1];
         if(_loc2_ == null)
         {
            trace("*** body ID " + param1 + " undefined ***");
            return null;
         }
         if(_loc2_.getType() != PffObj.kTypeBody)
         {
            trace("*** id " + param1 + " is not type RigidBody ***");
            return null;
         }
         return _loc2_;
      }
      
      public function getSpringFromID(param1:uint) : PffSpring
      {
         var _loc2_:PffSpring = this.m_objMap[param1];
         if(_loc2_ == null)
         {
            trace("*** spring ID " + param1 + " undefined ***");
            return null;
         }
         if(_loc2_.getType() != PffObj.kTypeSpring)
         {
            trace("*** id " + param1 + " is not type Spring ***");
            return null;
         }
         return _loc2_;
      }
      
      public function getJointFromID(param1:uint) : PffJoint
      {
         var _loc2_:PffJoint = this.m_objMap[param1];
         if(_loc2_ == null)
         {
            trace("*** joint ID " + param1 + " undefined ***");
            return null;
         }
         if(_loc2_.getType() != PffObj.kTypeJoint)
         {
            trace("*** id " + param1 + " is not type Joint ***");
            return null;
         }
         return _loc2_;
      }
      
      public function getAngularSpringFromID(param1:uint) : PffAngularSpring
      {
         var _loc2_:PffAngularSpring = this.m_objMap[param1];
         if(_loc2_ == null)
         {
            trace("*** angular spring ID " + param1 + " undefined ***");
            return null;
         }
         if(_loc2_.getType() != PffObj.kTypeAngularSpring)
         {
            trace("*** id " + param1 + " is not type Angular Spring ***");
            return null;
         }
         return _loc2_;
      }
   }
}

